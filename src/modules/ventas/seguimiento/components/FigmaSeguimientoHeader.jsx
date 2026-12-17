import { CrmPageHeader } from '../../../../core/ui/layout/CrmPageHeader.jsx';
import { CrmButton } from '../../../../core/ui/atoms/CrmButton.jsx';
import { Trash2, Upload } from 'lucide-react';
import { useCrmFilters, CrmSearchFilter, CrmPeriodFilter, CrmPeopleFilter, CrmQuickFilters, CrmSortFilter, CrmGroupFilter } from '../../../../core/ui/filters/index.js';
import { MESES, periodo } from '../../domain/seguimientoModel.js';
import { COLUMNAS_BUSQUEDA } from '../vista-principal/constants/columnasConstants.js';
import { VentasSkeleton } from './VentasSkeleton.jsx';
import { seguimientoFilterSections, seguimientoAdditionalFilterSections } from './seguimientoFilterSections.jsx';
import { SORT_FIELDS, GROUP_FIELDS } from '../domain/seguimientoFilterPolicy.js';

export function FigmaSeguimientoHeader({
  filters:providedFilters, onFilterChange, onResetFiltros, onOpenRegistrarVenta,
  canImportHistorical = false, onImportHistorical, canFilterAdvisors = true,
  asesores = [], planes = [], ubigeo = [], criteriosOrden, onCriteriosOrdenChange,
  agrupacionConfig, onAgrupacionConfigChange, periodRequest = null,
  hasAppliedFilters = false, onClearAll, catalogsLoading = false,
  catalogStatus = {}, onRetryCatalog = () => {},
  tabs,
}) {
  const filters = { search:'', searchCols:[], ...providedFilters };
  const controller = useCrmFilters(), family = 'seguimiento-toolbar';
  const selectedPeriod = periodo(filters.mes);
  const periodValue = `${selectedPeriod.year}-${String(selectedPeriod.month).padStart(2,'0')}`;
  const startDate = `${periodValue}-01`, endDate = `${periodValue}-${new Date(selectedPeriod.year,selectedPeriod.month,0).getDate()}`;
  const columnFilterCount = Object.values(filters.columnFilters || {}).filter(values => Array.isArray(values) && values.length > 0).length;
  const activeCount = [filters.planIds.length, filters.operador !== 'TODOS', filters.modalidad !== 'TODOS', Boolean(filters.tipoOperacion && !['TODOS','MIGRACION'].includes(filters.tipoOperacion)), Boolean(filters.estadoCobranzaPrimerPago && filters.estadoCobranzaPrimerPago !== 'TODOS'), Boolean(filters.fechaDesde || filters.fechaHasta), Boolean(filters.departamento || filters.provincia || filters.distrito)].filter(Boolean).length + columnFilterCount;
  const sortActive = !(criteriosOrden.length === 1 && criteriosOrden[0].columna === 'creacion' && criteriosOrden[0].direccion === 'DESC');
  const groupActive = agrupacionConfig.columna !== 'NINGUNO';
  const sections = seguimientoFilterSections({ filters, onFilterChange, planes, ubigeo, catalogStatus, onRetryCatalog, startDate, endDate });
  const additionalSections = seguimientoAdditionalFilterSections({ filters, onFilterChange, planes, catalogStatus, onRetryCatalog });
  return <CrmPageHeader title="Seguimiento" className="seguimiento-header" tabs={tabs}
    filters={<>
      <CrmSearchFilter controller={controller} family={family} label="Buscar orden, teléfono o cliente" placeholder="Buscar orden, teléfono, cliente..." value={filters.search} onValueChange={value => onFilterChange('search',value)} columns={COLUMNAS_BUSQUEDA.filter(column=>canFilterAdvisors||column.id!=='asesor').map(column => ({value:column.id,label:column.label}))} selectedColumns={filters.searchCols} onColumnsChange={value => onFilterChange('searchCols',value)} />
      <span ref={periodRequest}><CrmPeriodFilter controller={controller} family={family} label="Elegir periodo de ventas" displayLabel={filters.mes} value={periodValue} months={MESES} onValueChange={value => { const [year,month] = value.split('-'); onFilterChange('mes',`${MESES[Number(month)-1]} ${year}`); }} /></span>
      {canFilterAdvisors && <CrmPeopleFilter controller={controller} family={family} options={asesores.map(advisor => ({value:advisor.id,label:advisor.nombre,shortLabel:advisor.alias || advisor.nombre.split(' ')[0],initials:advisor.avatar,group:advisor.equipo,keywords:advisor.alias}))} values={filters.asesorIds} onValuesChange={value => onFilterChange('asesorIds',value)} loading={catalogsLoading} skeleton={<VentasSkeleton variant="advisors" />} error={catalogStatus.asesores?.error} onRetry={() => onRetryCatalog('asesores')} />}
      <CrmQuickFilters controller={controller} family={family} activeCount={activeCount} title="Filtros rápidos" width={680} sections={sections} additionalSections={additionalSections} onReset={onResetFiltros} loading={catalogsLoading} skeleton={<VentasSkeleton variant="filters" />} />
      <CrmSortFilter controller={controller} family={family} label={sortActive ? `Ordenar · ${criteriosOrden.length}` : 'Ordenar'} active={sortActive} fields={SORT_FIELDS.filter(field=>canFilterAdvisors||field.value!=='asesor')} directions={[{value:'DESC',label:'Descendente'},{value:'ASC',label:'Ascendente'}]} criteria={criteriosOrden.map(item => ({field:item.columna,direction:item.direccion}))} onChange={value => onCriteriosOrdenChange(value.map(item => ({columna:item.field,direccion:item.direction})))} defaultCriterion={{field:'creacion',direction:'DESC'}} newCriterion={{field:'creacion',direction:'ASC'}} />
        <CrmGroupFilter controller={controller} family={family} label={groupActive ? 'Agrupar por · 1' : 'Agrupar por'} title="Agrupar órdenes por" active={groupActive} value={{field:agrupacionConfig.columna,order:agrupacionConfig.orden,showEmpty:agrupacionConfig.mostrarVacios}} onChange={value => onAgrupacionConfigChange({columna:value.field,orden:value.order,mostrarVacios:value.showEmpty})} defaultValue={{field:'NINGUNO',order:'FLUJO',showEmpty:false}} fields={GROUP_FIELDS.filter(field=>canFilterAdvisors||field.value!=='ASESOR')} orders={[{value:'FLUJO',label:'Orden del flujo'},{value:'ASC',label:'Ascendente'},{value:'DESC',label:'Descendente'}]} />
      {hasAppliedFilters && <CrmButton className="crm-icon-button" title="Limpiar todos los filtros" aria-label="Limpiar todos los filtros" onClick={() => { onClearAll(); controller.close(); }}><Trash2 size={14} /></CrmButton>}
    </>}
    actions={<>
      {canImportHistorical && <CrmButton onClick={onImportHistorical}><Upload size={14} aria-hidden="true"/>Importar histórico CSV</CrmButton>}
      <CrmButton primary onClick={onOpenRegistrarVenta}>+ Registrar Venta</CrmButton>
    </>}
  />;
}
