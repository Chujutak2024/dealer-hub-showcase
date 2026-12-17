export const DEFAULT_COVERAGE_SEARCH_FIELDS=Object.freeze(['distrito','provincia','departamento']);
export const MODES = {DELIVERY:{label:'Delivery disponible',color:'#0073ea'},RECOJO:{label:'Punto de recojo',color:'#087f46'},ENCUENTRO:{label:'Punto de encuentro',color:'#087f46'},SIN_COBERTURA:{label:'Sin cobertura',color:'#e2445c'},SIN_INFORMACION:{label:'Sin información',color:null},REQUIERE_VERIFICACION:{label:'Por verificar',color:null}};
export const normalize = value => String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase().replace(/\s+/g,' ');
export function districtMode(zones) {
  const district=zones.filter(z=>!z.localidad);
  if(!district.length)return zones.length?'REQUIERE_VERIFICACION':'SIN_INFORMACION';
  const modes=new Set(district.map(z=>z.modalidad));
  if(modes.has('REQUIERE_VERIFICACION')||[...modes].some(m=>!MODES[m])||(modes.has('SIN_COBERTURA')&&modes.size>1))return 'REQUIERE_VERIFICACION';
  if(modes.has('DELIVERY'))return 'DELIVERY';
  if(modes.has('RECOJO'))return 'RECOJO';
  if(modes.has('ENCUENTRO'))return 'ENCUENTRO';
  return 'SIN_COBERTURA';
}
export function districts(master,zones=[]) {
  const byCode=new Map();for(const z of zones){const a=byCode.get(z.ubigeo)??[];a.push(z);byCode.set(z.ubigeo,a);}
  return master.map(u=>{const opciones=byCode.get(u.ubigeo)??[];return {...u,opciones,modo:districtMode(opciones)};});
}
export function filterDistricts(rows,{departamento='',provincia='',q=''}={}) {
  const query=normalize(q);
  return rows.filter(u=>(!departamento||u.departamento===departamento)&&(!provincia||u.provincia===provincia)&&(!query||normalize([u.ubigeo,u.departamento,u.provincia,u.distrito,...u.opciones.map(z=>z.localidad)].join(' ')).includes(query)));
}
export const modeGroup = mode => ['RECOJO','ENCUENTRO'].includes(mode)?'RECOJO':mode;
export function clientText(district){return `Ubicación: ${district.distrito}, ${district.provincia}, ${district.departamento}.\n${MODES[district.modo].label}.\n${district.opciones.map(o=>o.localidad?`Localidad: ${o.localidad} — ${MODES[o.modalidad]?.label??'Por verificar'}`:'').filter(Boolean).join('\n')}\nConfirma las condiciones de atención para tu ubicación específica.`.trim();}

// Text search is national and independent of the geographic dropdown scope.
export function coverageSearch(rows,{departamento='',provincia='',q='',fields=DEFAULT_COVERAGE_SEARCH_FIELDS}={}){
  const query=normalize(q);
  if(!query)return filterDistricts(rows,{departamento,provincia});
  const allowed=fields.filter(field=>['departamento','provincia','distrito'].includes(field));
  return rows.filter(row=>allowed.some(field=>normalize(row[field]).includes(query)||(field==='distrito'&&(row.opciones??[]).some(z=>normalize(z.localidad).includes(query)))));
}

// Keep service priority across the complete result set, before pagination.
export function sortCoverage(rows){
  const priority={DELIVERY:0,RECOJO:1,ENCUENTRO:1,SIN_COBERTURA:2,REQUIERE_VERIFICACION:3,SIN_INFORMACION:4};
  return [...rows].sort((a,b)=>(priority[a.modo]??4)-(priority[b.modo]??4));
}
