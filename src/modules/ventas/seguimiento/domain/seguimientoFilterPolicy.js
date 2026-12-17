import { ESTADOS, filtrarVentas, ordenarVentas, fechaISO, periodo } from '../../domain/seguimientoModel.js';

// Identificadores, texto libre y fechas no usan listas de valores en la tabla.
export const COLUMN_FILTER_FIELDS = ['asesor', 'estado', 'plan', 'operador', 'modalidad', 'departamento', 'provincia', 'distrito'];
export const canFilterColumn = id => COLUMN_FILTER_FIELDS.includes(id);
export const sanitizeColumnFilters = filters => Object.fromEntries(Object.entries(filters ?? {})
  .filter(([id, values]) => canFilterColumn(id) && Array.isArray(values))
  .map(([id, values]) => [id, [...new Set(values.filter(value => typeof value === 'string'))]]));

// Reutiliza catálogos ya cargados; nunca descarga ventas para enumerar opciones.
export function columnFilterValues(id, { asesores = [], planes = [], ubigeo = [] } = {}, selected = []) {
  if (!canFilterColumn(id)) return [];
  let options;
  if (id === 'asesor') options = asesores.map(person => person.nombre);
  else if (id === 'plan') options = planes.map(plan => plan.nombre);
  else if (id === 'estado') options = ESTADOS.map(state => state.label);
  else if (id === 'operador') options = ['Nova', 'Andina', 'Pacifica', 'Orbita'];
  else if (id === 'modalidad') options = ['Control', 'Prepago', 'Postpago'];
  else options = ubigeo.map(location => location[id]);
  return [...new Set(['', ...options, ...selected].filter(value => typeof value === 'string'))]
    .sort((a, b) => a.localeCompare(b, 'es'));
}

export const SORT_FIELDS = [
  { value:'creacion', label:'Fecha' },
  { value:'asesor', label:'Asesor' },
  { value:'estado', label:'Estado' },
  { value:'entrega', label:'Fecha de entrega' },
  { value:'departamento', label:'Departamento' },
];
export const GROUP_FIELDS = [
  { value:'NINGUNO', label:'Sin agrupar' },
  { value:'ASESOR', label:'Asesor' },
  { value:'ESTADO', label:'Estado' },
  { value:'DEPARTAMENTO', label:'Departamento' },
  { value:'OPERADOR', label:'Operador' },
  { value:'MODALIDAD', label:'Modalidad' },
];
export const canSortColumn = id => SORT_FIELDS.some(field=>field.value===id);
export const canGroupColumn = id => id !== 'NINGUNO' && GROUP_FIELDS.some(field=>field.value===id.toUpperCase());
export const sanitizeSort = criteria => {
  const seen=new Set();
  const valid=(criteria || []).filter(item=>item && canSortColumn(item.columna) && !seen.has(item.columna) && seen.add(item.columna)).map(item=>({columna:item.columna,direccion:item.direccion==='ASC'?'ASC':'DESC'}));
  return valid.length ? valid : [{columna:'creacion',direccion:'DESC'}];
};
export const sanitizeGroup = group => group && GROUP_FIELDS.some(field=>field.value===group.columna)
  ? {...group,orden:['FLUJO','ASC','DESC'].includes(group.orden)?group.orden:'FLUJO',mostrarVacios:Boolean(group.mostrarVacios)}
  : {columna:'NINGUNO',orden:'FLUJO',mostrarVacios:false};

export function sanitizePeriodDates(filters) {
  const canonical = /^(\d{4})-(\d{2})$/.exec(filters.mes || '');
  const { year, month } = canonical ? {year:Number(canonical[1]),month:Number(canonical[2])} : periodo(filters.mes);
  if (!year || month < 1 || month > 12) return filters;
  const first = `${year}-${String(month).padStart(2,'0')}-01`;
  const last = `${first.slice(0,7)}-${new Date(year,month,0).getDate()}`;
  const clamp = value => !value || !fechaISO(value) ? '' : value < first ? first : value > last ? last : value;
  const result = {...filters};
  if ('fechaDesde' in filters) result.fechaDesde = clamp(filters.fechaDesde);
  if ('fechaHasta' in filters) result.fechaHasta = clamp(filters.fechaHasta);
  if (result.fechaDesde && result.fechaHasta && result.fechaDesde > result.fechaHasta) {
    result.fechaDesde = ''; result.fechaHasta = '';
  }
  return result;
}

export function sanitizeCommercialFilters(filters) {
  return {...sanitizePeriodDates(filters),
    ...('estadoCobranzaPrimerPago' in filters ? {estadoCobranzaPrimerPago:['CONFIRMADO','SIN_CONFIRMAR'].includes(filters.estadoCobranzaPrimerPago) ? filters.estadoCobranzaPrimerPago : 'TODOS'} : {}),
    modalidad:['CONTROL','PREPAGO'].includes(filters.modalidad)?filters.modalidad:'TODOS',
    operador:['NOVA','ANDINA','PACIFICA','ORBITA'].includes(filters.operador)?filters.operador:'TODOS',
  };
}
export function projectOperationalPage(rows, filters, criteria) {
  const all=ordenarVentas(filtrarVentas(rows,filters),sanitizeSort(criteria));
  const pageSize=Math.max(1,Number(filters.pageSize)||10),totalPages=Math.max(1,Math.ceil(all.length/pageSize));
  const page=Math.min(totalPages,Math.max(1,Number(filters.page)||1));
  return {all,items:all.slice((page-1)*pageSize,page*pageSize),page,pageSize,total:all.length,totalPages};
}
