import { initialSalesColumns, isOwnSalesView, restoreOwnSalesStatus } from './domain/seguimientoAccess.js';
import { getConfiguredApiMode } from '../../../core/api/httpClient.js';
import { CrmButton } from '../../../core/ui/atoms/CrmButton.jsx';
import { CrmPageTabs } from '../../../core/ui/layout/CrmPageTabs.jsx';
const ImportCsvDialog = () => null; // CSV import is not part of the public showcase.
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { migrationConfigKey, readMigrationConfig, saleFieldSettings } from '../../../core/api/migrationConfig.js';
import { usePersonDisplay } from '../../../core/context/personDisplayContext.js';
import { routeTo } from '../../../app/routes.js';
import { useAdminSession } from '../../../core/auth/adminSessionContext.js';
import { preferenceKey } from '../../../core/auth/workspacePreferences.js';
import { useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SeguimientoTeamContext } from '../../../core/context/SeguimientoTeamContext.js';
import { FigmaSeguimientoHeader } from './components/FigmaSeguimientoHeader.jsx';
import { FigmaKpiRow } from './vista-principal/components/FigmaKpiRow.jsx';
import { VistaPrincipalView } from './vista-principal/page.jsx';
import { ExportOrdersModal } from './components/ExportOrdersModal.jsx';
import { ArchivarModal } from './vista-principal/components/ArchivarModal.jsx';
import { CrmQueryNotice } from '../../../core/ui/feedback/CrmQueryNotice.jsx';
import { TODAS_LAS_COLUMNAS, COLUMNAS_MIGRACION, COLUMNAS_SIN_ENTREGA } from './vista-principal/constants/columnasConstants.js';
import { filasExportacion, proyectarConteosEstado, periodoActualLima } from '../domain/seguimientoModel.js';
import { descargarExcel } from '../domain/exportarExcel.js';
import { sanitizeSort, sanitizeGroup, sanitizeCommercialFilters, sanitizeColumnFilters, sanitizePeriodDates } from './domain/seguimientoFilterPolicy.js';
import { hideColumn, moveColumn, sanitizeColumnWidths } from './vista-principal/domain/tableLayout.js';
import { ventasApi } from '../../../core/api/ventasApi.js';
import { CrmPageTransition } from '../../../core/ui/CrmPageTransition.jsx';
import { useVentasQuery, useVentasCatalogs } from '../hooks/useVentasQueries.js';
import { VentasSkeleton } from './components/VentasSkeleton.jsx';
import { CrmLoadingTransition } from '../../../core/ui/CrmLoadingTransition.jsx';
import { queryPresentation } from '../../../core/query/queryPresentation.js';
import { useVentasCellUndo } from './vista-principal/hooks/useVentasCellUndo.js';

const defaultOperationalFilters = () => ({
  search: '', searchCols: ['orden', 'dni', 'contacto', 'portar', 'cliente'], mes: periodoActualLima(),
  asesorIds: [], planIds: [], operador: 'TODOS', modalidad: 'TODOS', tipoOperacion: 'PORTABILIDAD', estado: 'TODOS', estadoCobranzaPrimerPago: 'TODOS',
  fechaDesde: '', fechaHasta: '', departamento: '', provincia: '', distrito: '',
  columnFilters: {}, page: 1, pageSize: 10,
});
function supportedColumns(value, ownView = false) {
  return initialSalesColumns(value, ownView).filter(id => getConfiguredApiMode() !== 'rest' || TODAS_LAS_COLUMNAS.find(c => c.id === id)?.restSupported !== false);
}
function supportedFilters(value) {
  const supported = new Set(supportedColumns(TODAS_LAS_COLUMNAS.map(c=>c.id)));
  return {...value,columnFilters:Object.fromEntries(Object.entries(sanitizeColumnFilters(value.columnFilters)).filter(([id])=>supported.has(id)))};
}
const defaultSort = () => [{ columna: 'creacion', direccion: 'DESC' }];
const defaultGroup = () => ({ columna: 'NINGUNO', orden: 'FLUJO', mostrarVacios: false });
const WIDTH_KEY = 'dealerhub_seguimiento_anchos_v1';
const saleViews = [{ id: 'altas', label: 'Portabilidad' }];
const VIEW_KEY = 'dealerhub_seguimiento_vista_v1';
const LAYOUT_KEY = 'dealerhub_seguimiento_layout_v1';
function savedLayout(key) {
  try {
    const layout = JSON.parse(localStorage.getItem(key) || 'null');
    return layout && Array.isArray(layout.columns) ? layout : null;
  } catch { return null; }
}
function savedView(key) {
  try {
    const view = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (!view || !Array.isArray(view.columns) || !Array.isArray(view.sort) || !view.group?.columna) return null;
    return view;
  } catch { return null; }
}

export function SeguimientoPage() {
  const {user}=useAdminSession();
  const ownView=isOwnSalesView(user);
  const cache=useQueryClient();
  const [importing,setImporting]=useState(false);
  const layoutKey=preferenceKey(user.id,LAYOUT_KEY+(ownView?'_propio_v1':'')),viewKey=preferenceKey(user.id,VIEW_KEY+(ownView?'_propio_v1':'')),widthKey=preferenceKey(user.id,WIDTH_KEY);
  const navigate = useNavigate();
  const location = useLocation();
  const [saleView, setSaleView] = useState('altas');
  const isMigration = saleView === 'migracion';
  const { selectedTeams, teams, teamsLoading, teamsError } = useContext(SeguimientoTeamContext);
  const [initialView] = useState(()=>ownView ? restoreOwnSalesStatus(savedView(viewKey)) : savedView(viewKey));
  const [initialLayout] = useState(()=>ownView ? restoreOwnSalesStatus(savedLayout(layoutKey)) : savedLayout(layoutKey));
  const { display: advisorDisplay, setDisplay: setAdvisorDisplay } = usePersonDisplay();
  const [operationalFilters, setOperationalFilters] = useState(() => sanitizeCommercialFilters(supportedFilters({ ...defaultOperationalFilters(), ...initialView?.filters, mes: periodoActualLima(), fechaDesde: '', fechaHasta: '', page: 1 })));
  const [criteriosOrden, setCriteriosOrden] = useState(() => sanitizeSort(initialView?.sort));
  const [agrupacionConfig, setAgrupacionConfig] = useState(() => sanitizeGroup(initialView?.group));
  const [baseColumns, setBaseColumns] = useState(() => supportedColumns(initialLayout?.columns ?? initialView?.columns, ownView));
  const [columnsByType, setColumnsByType] = useState({});
  const saleConfig = useQuery({
    queryKey: migrationConfigKey(user.id), queryFn: ({ signal }) => readMigrationConfig(signal),
    enabled: !user.soloOjt && (isMigration || operationalFilters.tipoOperacion !== 'TODOS'),
  });
  const operation = isMigration ? 'MIGRACION'
    : ['PORTABILIDAD', 'LINEA_NUEVA'].includes(operationalFilters.tipoOperacion) ? operationalFilters.tipoOperacion : 'TODOS';
  const visibleForView = id => isMigration ? !COLUMNAS_SIN_ENTREGA.includes(id) : !TODAS_LAS_COLUMNAS.find(c => c.id === id)?.soloMigracion;
  const preset = saleFieldSettings(saleConfig.data, operation).columnas;
  const fallback = isMigration ? supportedColumns(COLUMNAS_MIGRACION, ownView) : baseColumns;
  const columns = (operation === 'TODOS' ? baseColumns
    : columnsByType[operation] ?? (preset ? supportedColumns(preset, ownView) : fallback)).filter(visibleForView);
  function setColumns(change) {
    if (operation === 'TODOS') setBaseColumns(change);
    else setColumnsByType(current => ({ ...current, [operation]: change(current[operation] ?? columns) }));
  }
  const [columnWidths, setColumnWidths] = useState(() => {
    try { return sanitizeColumnWidths(initialLayout?.widths ?? JSON.parse(sessionStorage.getItem(widthKey) || 'null') ?? initialView?.widths); } catch { return sanitizeColumnWidths(initialLayout?.widths ?? initialView?.widths); }
  });
  useEffect(() => {
    try { localStorage.setItem(layoutKey, JSON.stringify({ columns: baseColumns, widths: columnWidths, advisorDisplay, salesStatusVersion:2 })); } catch { /* Layout still works without browser storage. */ }
    try { sessionStorage.setItem(widthKey, JSON.stringify(columnWidths)); } catch { /* Preserve existing session preferences when available. */ }
  }, [baseColumns, columnWidths, advisorDisplay, layoutKey, widthKey]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const { asesores, planes, ubigeo, catalogsLoading, catalogStatus, retryCatalog } = useVentasCatalogs();
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(() => location.state?.message ? { type: 'success', title: location.state.message, description: 'La orden ya está disponible en Seguimiento.' } : null);
  const periodRef = useRef(null);
  const teamFilters = teams.length===0 || teams.every(team=>selectedTeams.includes(team.id)) ? {} : selectedTeams.length===0 ? {sinSupervisores:true} : {supervisorIds:selectedTeams};
  const urlClient = new URLSearchParams(location.search).get('clienteId');
  const urlAdvisor = new URLSearchParams(location.search).get('asesor');
  const baseFilters = { ...operationalFilters, tipoOperacion: operation, criteriosOrden, agrupacionConfig };
  const filters = urlAdvisor ? { ...baseFilters, asesorIds:[urlAdvisor] } : baseFilters;
  const query = { ...filters, tipoOperacion: operation === 'TODOS' ? 'ALTAS_MOVILES' : operation,
    ...teamFilters, ...(urlClient?{clienteId:urlClient}:{}) };
  const enabled = !teamsLoading && !teamsError;
  const pageQuery = useVentasQuery('listarVentas',[query],{enabled});
  const mobileCatalogQuery=useVentasQuery('listarCatalogosMoviles',[],{enabled});
  const cellChanges = useVentasCellUndo({identity:user.id,enabled:user.capacidades?.includes('ventas:editar')&&!busy&&!modal&&!importing&&!location.state?.backgroundLocation,onNotice:setNotice});
  useEffect(() => {
    function onKeyDown(event) {
      if (busy || modal || importing || location.state?.backgroundLocation) return;
      const target = event.target;
      const isEditingText = target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      if (isEditingText) return;
      if ((event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault();
        document.querySelector('.seguimiento-header .crm-search-filter button, .seguimiento-header .crm-filter-trigger')?.click();
      } else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' && user.capacidades?.includes('ventas:editar')) {
        if (!cellChanges.pending) {
          event.preventDefault();
          void cellChanges.undo();
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [busy, modal, importing, location.state?.backgroundLocation, user.capacidades, cellChanges]);
  const ventas = (pageQuery.data?.items ?? []).filter(venta => (venta.tipoOperacion === 'MIGRACION') === isMigration);
  const pagination = pageQuery.data ?? {page:1,pageSize:10,total:0,totalPages:1};
  const serverSummary = pageQuery.data?.summary;
  const displayedGroup = pageQuery.isPlaceholderData
    ? serverSummary?.groupBy ? {...agrupacionConfig,columna:serverSummary.groupBy.toUpperCase()} : defaultGroup()
    : agrupacionConfig;
  const activeQueries = [pageQuery];
  const error = teamsError ? 'No se pudieron cargar los supervisores. Reintenta desde el menú.' : activeQueries.find(q => q.error)?.error?.message || null;
  const { initialLoading, isUpdating } = queryPresentation(activeQueries, { waiting: teamsLoading, error });
  async function cargarVentas() {
    const results = await Promise.all(activeQueries.map(q => q.refetch()));
    const failed = results.find(result=>result.error);
    if (failed) throw failed.error;
  }

  function updateFilter(key, value) {
    if (key === 'asesorIds' && new URLSearchParams(location.search).has('asesor')) navigate(location.pathname);
    setOperationalFilters(prev => sanitizePeriodDates({
      ...prev,
      [key]: value,
      page: 1,
      ...(key === 'mes' ? { fechaDesde: '', fechaHasta: '' } : {}),
      ...(key === 'departamento' ? { provincia: '', distrito: '' } : {}),
      ...(key === 'provincia' ? { distrito: '' } : {}),
    }));
  }
  function changeSaleView(value) {
    if (value === saleView) return;
    setSaleView(value);
    setSelectedIds(new Set());
    setOperationalFilters(previous => ({
      ...defaultOperationalFilters(), mes: previous.mes, pageSize: previous.pageSize, asesorIds: previous.asesorIds,
    }));
    setCriteriosOrden(defaultSort());
    setAgrupacionConfig(defaultGroup());
  }
  function resetFilters() {
    if (new URLSearchParams(location.search).has('asesor')) navigate(location.pathname);
    setOperationalFilters({
      ...defaultOperationalFilters(),
      mes: operationalFilters.mes,
      pageSize: operationalFilters.pageSize,
    });
    setCriteriosOrden(defaultSort());
    setAgrupacionConfig(defaultGroup());
  }
  function group(value) {
    setAgrupacionConfig(sanitizeGroup(value));
    setOperationalFilters(prev => ({...prev,page:1}));
  }
  function sort(criteria) { setCriteriosOrden(sanitizeSort(criteria)); setOperationalFilters(prev => ({ ...prev, page: 1 })); }
  function clearAllFilters() {
    if (new URLSearchParams(location.search).has('asesor')) navigate(location.pathname);
    setOperationalFilters({
      ...defaultOperationalFilters(),
      pageSize: operationalFilters.pageSize,
    });
    setCriteriosOrden(defaultSort());
    setAgrupacionConfig(defaultGroup());
  }
  function actualizarVenta(id, payload, before) {
    return cellChanges.commit(id,payload,before);
  }
  async function copy() {
    try {
      const selected = await ventasApi.obtenerSeleccion([...selectedIds]);
      if (!selected.length) return;
      const fields = columns.map(id => TODAS_LAS_COLUMNAS.find(c => c.id === id)).filter(Boolean);
      const tsv = filasExportacion(selected, fields).map(row => row.map(value => String(value).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
      await navigator.clipboard.writeText(tsv);
      setNotice({ type: 'success', title: `${selected.length} órdenes copiadas al portapapeles`, description: 'Columnas visibles, con sus encabezados.' });
    } catch { setNotice({ type: 'error', title: 'No se pudieron copiar las órdenes', description: 'Tu selección se conserva.', action: copy }); }
  }
  async function exportSelection(comentarios) {
    if (busy) return;
    setBusy(true);
    setNotice({ type: 'loading', title: 'Preparando archivo…', description: `Exportando ${selectedIds.size} órdenes a Excel.` });
    try {
      const selected = await ventasApi.obtenerSeleccion([...selectedIds]);
      if (!selected.length) throw new Error('No hay selección');
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const fields = columns.map(id => TODAS_LAS_COLUMNAS.find(c => c.id === id)).filter(Boolean);
      descargarExcel(filasExportacion(selected, fields, comentarios));
      setModal(null);
      setNotice({ type: 'success', title: 'Archivo exportado correctamente', description: `Se exportaron ${selected.length} órdenes a Excel.` });
    } catch {
      setNotice({ type: 'error', title: 'No se pudo exportar', description: 'Tu selección se conserva.', action: () => exportSelection(comentarios) });
    } finally { setBusy(false); }
  }
  async function archive() {
    if (busy) return;
    setBusy(true);
    const count = selectedIds.size;
    try {
      await ventasApi.archivarVentas([...selectedIds]);
      setSelectedIds(new Set()); setModal(null);
      // Active queries refresh through mutation invalidation.
      setNotice({ type: 'success', title: `${count} órdenes archivadas`, description: 'Se ocultaron de Seguimiento. Sus datos se conservaron.' });
    } catch { setNotice({ type: 'error', title: 'No se pudieron archivar las órdenes', description: 'Tu selección se conserva.', action: archive }); }
    finally { setBusy(false); }
  }
  function addColumn(id, reference, side) {
    if (!TODAS_LAS_COLUMNAS.some(c=>c.id===id) || !supportedColumns([id]).includes(id) || !visibleForView(id)) return;
    setColumns(prev => {
      if (prev.includes(id)) return prev;
      const index = reference ? prev.indexOf(reference) : -1;
      const next = [...prev]; next.splice(index < 0 ? next.length : index + (side === 'right' ? 1 : 0), 0, id); return next;
    });
  }
  const counts = proyectarConteosEstado(serverSummary?.porEstado ?? {});
  const resumen = {
    creadas: counts.CREADA,
    pendientes: counts.PENDIENTE,
    enCamino: counts.EN_CAMINO,
    activadas: counts.ACTIVADA,
    canceladas: counts.CANCELADA,
  };
  const activeFilters = filters;
  const filtered = Boolean(urlAdvisor || operationalFilters.search || operationalFilters.asesorIds?.length || operationalFilters.planIds?.length ||
        operationalFilters.operador !== 'TODOS' || operationalFilters.modalidad !== 'TODOS' || operationalFilters.tipoOperacion !== 'TODOS' || operationalFilters.estado !== 'TODOS' ||
        operationalFilters.fechaDesde || operationalFilters.fechaHasta || operationalFilters.estadoCobranzaPrimerPago !== 'TODOS' || operationalFilters.departamento ||
        operationalFilters.provincia || operationalFilters.distrito || Object.values(operationalFilters.columnFilters || {}).some(v => v?.length));

  const activeQuickFilters = {
    asesor: Boolean(urlAdvisor || operationalFilters.asesorIds?.length),
    estado: Boolean(operationalFilters.estado && operationalFilters.estado !== 'TODOS'),
    plan: Boolean(operationalFilters.planIds?.length),
    operador: Boolean(operationalFilters.operador && operationalFilters.operador !== 'TODOS'),
    modalidad: Boolean(operationalFilters.modalidad && operationalFilters.modalidad !== 'TODOS'),
    departamento: Boolean(operationalFilters.departamento),
    provincia: Boolean(operationalFilters.provincia),
    distrito: Boolean(operationalFilters.distrito),
  };
  function handleHideColumn(id) {
    setColumns(prev => hideColumn(prev, id, ownView ? ['creacion', 'orden'] : undefined));
    if (operationalFilters.columnFilters?.[id]?.length) {
      const nextColumnFilters = { ...operationalFilters.columnFilters };
      delete nextColumnFilters[id];
      updateFilter('columnFilters', sanitizeColumnFilters(nextColumnFilters));
    }
  }
  const hasAppliedFilters = (filtered || operationalFilters.mes !== defaultOperationalFilters().mes ||
        JSON.stringify(criteriosOrden) !== JSON.stringify(defaultSort()) || agrupacionConfig.columna !== 'NINGUNO');

  return <div className="seguimiento-page">
    {user.capacidades?.includes('importaciones:ejecutar')&&urlClient&&<div className="crm-directory-actions" style={{padding:'8px 24px'}}><span>Ventas del cliente · período seleccionado</span><CrmButton onClick={()=>navigate(routeTo('sales'))}>Quitar filtro de cliente</CrmButton></div>}
    {importing&&<ImportCsvDialog tipo="seguimiento-ventas-inicial" onClose={()=>setImporting(false)} onImported={()=>cache.invalidateQueries()}/>}
    <FigmaSeguimientoHeader canFilterAdvisors={!ownView} filters={activeFilters} onFilterChange={updateFilter}
      tabs={<CrmPageTabs label="Vistas de Seguimiento" items={saleViews} value={saleView} onValueChange={changeSaleView} />}
      onResetFiltros={() => { navigate(location.pathname); resetFilters(); }} onOpenRegistrarVenta={() => navigate(routeTo('register'),{state:{backgroundLocation:location}})} asesores={asesores} planes={planes} ubigeo={ubigeo}
      hasAppliedFilters={hasAppliedFilters}
      canImportHistorical={user.capacidades?.includes('importaciones:ejecutar')} onImportHistorical={()=>setImporting(true)}
      onClearAll={clearAllFilters}
      criteriosOrden={criteriosOrden} onCriteriosOrdenChange={sort} agrupacionConfig={agrupacionConfig} onAgrupacionConfigChange={group}
      catalogStatus={catalogStatus} onRetryCatalog={retryCatalog}
      catalogsLoading={catalogsLoading} periodRequest={periodRef} />
    <div className="seguimiento-fixed-kpis"><CrmLoadingTransition loading={initialLoading} skeleton={<VentasSkeleton variant="kpis" />}>
      <FigmaKpiRow resumen={resumen} estadoFiltro={operationalFilters.estado} isLoading={initialLoading} migration={isMigration} onSelectEstado={value => updateFilter('estado', value)} />
    </CrmLoadingTransition></div>
    <div className="seguimiento-workspace"><CrmPageTransition screenKey="seguimiento" className="crm-workspace-view"><VistaPrincipalView initialLoading={initialLoading} mutationPending={cellChanges.pending} catalogosMoviles={mobileCatalogQuery.data} ventas={ventas} ubigeo={ubigeo} advisorDisplay={advisorDisplay} onAdvisorDisplayChange={setAdvisorDisplay} onCellNotice={setNotice} columnWidths={columnWidths} onColumnWidthChange={(id, width) => setColumnWidths(prev => ({ ...prev, [id]: width }))} pagination={pagination} serverGroups={serverSummary?.groups} isLoading={initialLoading} isUpdating={isUpdating} error={error}
        onRetry={() => { cargarVentas().catch(() => {}); }} onVerDetalle={venta => navigate(routeTo('order',{id:venta.id}), { state: { backgroundLocation: location } })} readOnly={!user.capacidades?.includes('ventas:editar')} onActualizarVenta={actualizarVenta}
        onPageChange={page => { setOperationalFilters(prev => ({ ...prev, page })); }} onPageSizeChange={value => updateFilter('pageSize', value)}
        planes={planes} asesores={asesores} agrupacionConfig={displayedGroup} selectedIds={selectedIds} setSelectedIds={setSelectedIds}
        onOpenArchivarModal={user.capacidades?.includes('ventas:regularizar')?() => setModal('archive'):undefined} onOpenExportarModal={user.capacidades?.includes('ventas:exportar')?() => setModal('export'):undefined} onCopy={copy}
        requiredColumns={ownView?['creacion','orden']:undefined} visibleColumns={columns} canShowColumn={visibleForView} onHideColumn={handleHideColumn} onAddColumn={addColumn} onMoveColumn={(id, reference, side) => setColumns(prev => moveColumn(prev, id, reference, side))}
        columnFilters={operationalFilters.columnFilters} activeQuickFilters={activeQuickFilters} criteriosOrden={criteriosOrden} onColumnFilter={(id, values) => updateFilter('columnFilters', sanitizeColumnFilters({ ...operationalFilters.columnFilters, [id]: values }))}
        onColumnSort={(id, direction) => sort([{ columna: id, direccion: direction }])} onColumnGroup={id => group({ columna: id.toUpperCase(), orden: 'FLUJO', mostrarVacios: false })}
        emptyKind={filtered ? 'search' : 'period'} mes={operationalFilters.mes} onClear={resetFilters}
        onPeriod={() => periodRef.current?.querySelector('button')?.click()} onRegister={() => navigate(routeTo('register'),{state:{backgroundLocation:location}})} /></CrmPageTransition></div>
    {modal === 'export' && <ExportOrdersModal isOpen onClose={() => setModal(null)} count={selectedIds.size} busy={busy} onExport={exportSelection} />}
    <ArchivarModal isOpen={modal === 'archive'} onClose={() => setModal(null)} count={selectedIds.size} busy={busy} onConfirm={archive} />
    <CrmQueryNotice notice={notice} onClose={() => setNotice(null)} refreshing={isUpdating && !cellChanges.pending && !modal && !importing && !location.state?.backgroundLocation} refreshTitle="Actualizando órdenes…" />
  </div>;
}
