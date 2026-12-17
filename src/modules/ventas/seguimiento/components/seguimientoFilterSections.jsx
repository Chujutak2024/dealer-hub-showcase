import { saleTypeOptions } from '../../../../core/api/migrationConfig.js';

// Domain options and dependent values stay here; core only renders the sections.
export function seguimientoFilterSections({ filters, onFilterChange, ubigeo, catalogStatus, onRetryCatalog, startDate, endDate }) {
  const choices = (id, label, pairs, className) => ({ id, label, className, value:filters[id], neutralValue:'TODOS', toggleOffValue:'TODOS', options:pairs.map(([value,label]) => ({value,label})), onChange:value => onFilterChange(id,value) });
  const catalog = key => ({ error:catalogStatus[key]?.error, onRetry:() => onRetryCatalog(key) });
  const locationOptions = key => [...new Set(ubigeo.filter(item =>
    (!filters.departamento || key === 'departamento' || item.departamento === filters.departamento) &&
    (!filters.provincia || key !== 'distrito' || item.provincia === filters.provincia)).map(item => item[key]))];
  const sections = [];
  sections.push({ id:'dates', type:'fields', label:'Fecha de creación', className:'crm-date-section', rangeMin:startDate,rangeMax:endDate, fields:[['fechaDesde','Desde'],['fechaHasta','Hasta']].map(([id,label]) => {
    const defaultValue = id === 'fechaDesde' ? startDate : endDate;
    return { id, label, type:'date', value:filters[id] || defaultValue, resetValue:defaultValue, min:id === 'fechaHasta' ? filters.fechaDesde || startDate : startDate, max:id === 'fechaDesde' ? filters.fechaHasta || endDate : endDate, onChange:value => onFilterChange(id,value === defaultValue ? '' : value) };
  }) });
  sections.push({...choices('estadoCobranzaPrimerPago','Primer pago',[['TODOS','Todos'],['CONFIRMADO','Confirmado'],['SIN_CONFIRMAR','Sin confirmar']]),presentation:'segmented'});
  if (filters.tipoOperacion !== 'MIGRACION')
    sections.push(choices('tipoOperacion', 'Tipo de venta', [['TODOS', 'Todos'], ...saleTypeOptions.filter(([id]) => id !== 'MIGRACION')]));
  sections.push({ id:'location', type:'fields', layout:'full', label:'Ubicación', className:'crm-location-section', ...catalog('ubigeo'), fields:[['departamento','Departamento'],['provincia','Provincia'],['distrito','Distrito']].map(([id,label]) => ({ id, label, value:filters[id], dependsOn:id==='provincia'?'departamento':id==='distrito'?'provincia':undefined, clearOnChange:id==='departamento'?['provincia','distrito']:id==='provincia'?['distrito']:[], disabled:(id === 'provincia' && !filters.departamento) || (id === 'distrito' && !filters.provincia), options:[{value:'',label},...locationOptions(id).map(value => ({value,label:value}))], optionsFor:values=>[{value:'',label},...[...new Set(ubigeo.filter(item=>(!values.departamento||id==='departamento'||item.departamento===values.departamento)&&(!values.provincia||id!=='distrito'||item.provincia===values.provincia)).map(item=>item[id]))].map(value=>({value,label:value}))], onChange:value => onFilterChange(id,value) })) });
  return filters.tipoOperacion === 'MIGRACION'
    ? sections.filter(section => section.id !== 'location' && section.id !== 'estadoCobranzaPrimerPago') : sections;
}

export function seguimientoAdditionalFilterSections({ filters, onFilterChange, planes, catalogStatus, onRetryCatalog }) {
  return [
    {id:'plan',type:'multi',label:'Plan',allLabel:'Todos los planes',values:filters.planIds,error:catalogStatus.planes?.error,onRetry:() => onRetryCatalog('planes'),
      onChange:value => onFilterChange('planIds',value),options:planes.map(plan => ({value:plan.id,label:plan.nombre}))},
    ...[
      ['modalidad','Modalidad',[['CONTROL','Control'],['PREPAGO','Prepago']]],
      ['operador','Operador de origen',[['NOVA','Nova'],['ANDINA','Andina'],['PACIFICA','Pacifica'],['ORBITA','Orbita']]],
    ].map(([id,label,options]) => ({id,label,value:filters[id],neutralValue:'TODOS',
      options:options.map(([value,label]) => ({value,label})),onChange:value => onFilterChange(id,value)})),
  ].filter(section => filters.tipoOperacion !== 'MIGRACION' || section.id === 'plan');
}
