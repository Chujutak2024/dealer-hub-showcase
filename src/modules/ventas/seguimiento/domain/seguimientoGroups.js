import { ESTADOS, valorColumna } from '../../domain/seguimientoModel.js';

export function groupKey(row, column) {
  if (column === 'asesor') return row.asesorId || `raw:${row.asesorNombre || ''}`;
  return valorColumna(row, column) || 'Sin valor';
}

// The API supplies totals for the complete filtered set. Rows remain paginated.
export function groupPageRows(rows, metadata, config, advisors = []) {
  const column = config.columna.toLowerCase();
  const byKey = new Map();
  for (const row of rows) {
    const key = groupKey(row, column);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(row);
  }
  const groups=[...metadata];
  if (column === 'asesor' && config.mostrarVacios) for (const advisor of advisors) {
    if (!groups.some(group=>group.key===advisor.id)) groups.push({key:advisor.id,label:advisor.nombre,total:0});
  }
  return groups.map(group => ({ ...group, items: byKey.get(group.key) ?? [] }))
    .filter(group => group.items.length || (config.mostrarVacios && group.total === 0));
}

// Same pagination contract in the isolated demo mode, without a second UI filtering pass.
export function groupDemoRows(rows, config) {
  if (!config?.columna || config.columna === 'NINGUNO') return { rows, groups: null };
  const column = config.columna.toLowerCase(), map = new Map();
  for (const row of rows) {
    const key = groupKey(row, column);
    if (!map.has(key)) map.set(key, {key,label:valorColumna(row,column) || 'Sin valor',total:0,items:[]});
    const group = map.get(key); group.total++; group.items.push(row);
  }
  if (column === 'estado') for (const state of ESTADOS) if (!map.has(state.label)) map.set(state.label,{key:state.label,label:state.label,total:0,items:[]});
  const groups = [...map.values()].sort((a,b) => config.orden === 'FLUJO' && column === 'estado'
    ? ESTADOS.findIndex(s=>s.label===a.label)-ESTADOS.findIndex(s=>s.label===b.label)
    : a.label.localeCompare(b.label,'es')*(config.orden==='DESC'?-1:1) || a.key.localeCompare(b.key));
  return { rows:groups.flatMap(g=>g.items), groups:groups.map(({key,label,total})=>({key,label,total})) };
}
