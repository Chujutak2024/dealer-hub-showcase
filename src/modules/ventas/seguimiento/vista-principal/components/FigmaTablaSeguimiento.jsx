import { groupPageRows } from '../../domain/seguimientoGroups.js';
import { canSortColumn } from '../../domain/seguimientoFilterPolicy.js';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Archive, Check, Copy, Expand, FileDown, LoaderCircle, Plus, X } from 'lucide-react';
import { CrmColumnHeading } from '../../../../../core/ui/tables/CrmColumnHeader.jsx';
import { useCrmColumnHeaderWidths } from '../../../../../core/ui/tables/useCrmColumnHeaderWidths.js';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { div as MotionDiv } from 'motion/react-m';
import { useAnimate } from 'motion/react-mini';
import { FigmaCheckbox } from '../../../../../core/ui/FigmaCheckbox.jsx';
import { FigmaIcon } from '../../../../../core/ui/FigmaIcon.jsx';
import { CrmButton } from '../../../../../core/ui/atoms/CrmButton.jsx';
import { CrmDateChip } from '../../../../../core/ui/tables/CrmDateChip.jsx';
import { CrmStatusFill } from '../../../../../core/ui/tables/CrmStatusFill.jsx';
import { CrmPopover } from '../../../../../core/ui/overlays/CrmPopover.jsx';
import { CrmDropdown } from '../../../../../core/ui/fields/CrmDropdown.jsx';
import { CrmMotion } from '../../../../../core/ui/CrmMotion.jsx';
import { CrmOptionList } from '../../../../../core/ui/CrmOptionList.jsx';
import { getEstadoStyle } from '../../../domain/ventaStatusStyle.js';
import { getConfiguredApiMode } from '../../../../../core/api/httpClient.js';
import { TODAS_LAS_COLUMNAS, COLUMNAS_PREDETERMINADAS } from '../constants/columnasConstants.js';
import { ESTADOS, estadoId, seleccionarPagina, valorColumna } from '../../../domain/seguimientoModel.js';
import { SeguimientoColumnMenu } from './SeguimientoColumnMenu.jsx';
import { SeguimientoCellMenu } from './SeguimientoCellMenu.jsx';
import { ColumnResizeHandle } from './ColumnResizeHandle.jsx';
import { SeguimientoInlineEditor } from './SeguimientoInlineEditor.jsx';
import { CrmTooltip } from '../../../../../core/ui/CrmTooltip.jsx';
import { clampColumnWidth, columnBounds, REQUIRED_COLUMNS } from '../domain/tableLayout.js';
import { SeguimientoTableState } from './SeguimientoTableState.jsx';
import { SeguimientoAdvisorChip } from './SeguimientoAdvisorChip.jsx';
import { SeguimientoDeliveryCalendar } from './SeguimientoDeliveryCalendar.jsx';
import { creationDate, deliveryPresentation, tableDate, tableTime, tablePlan } from '../../../domain/tablePresentation.js';
import { isValidVersion } from '../../../domain/mappers.js';
import { TEXT_CELL_FIELDS } from '../domain/cellEditing.js';
import { VentaEstadoDialog } from '../../components/VentaEstadoDialog.jsx';
import { requiereDialogoEstado } from '../../../domain/ventaTransicion.js';

export function FigmaTablaSeguimiento({
  readOnly=false, ventas = [], ubigeo = [], columnWidths: savedWidths = {}, onColumnWidthChange = () => {}, pagination = {}, isLoading = false, isUpdating = false, mutationPending = false, error, onRetry,
  onVerDetalle, onActualizarVenta, onPageChange, onPageSizeChange, planes = [], asesores = [], catalogosMoviles,
  agrupacionConfig, serverGroups, onOpenArchivarModal, onOpenExportarModal, selectedIds, setSelectedIds, onCopy,
  requiredColumns = REQUIRED_COLUMNS, visibleColumns = COLUMNAS_PREDETERMINADAS, canShowColumn, onHideColumn, onAddColumn, onMoveColumn = () => {}, onColumnFilter, onColumnSort,
  onColumnGroup, columnFilters = {}, activeQuickFilters = {}, criteriosOrden = [], emptyKind = 'search', mes = '', onClear, onPeriod, onRegister, onCellNotice = () => {}, advisorDisplay = 'avatar', onAdvisorDisplayChange = () => {},
}) {
  const [menu, setMenu] = useState(null);
  const [transition, setTransition] = useState(null);
  const [editor, setEditor] = useState(null);
  const [cellSaving, setSaving] = useState(false);
  const saving = cellSaving || mutationPending;
  const [saveError, setSaveError] = useState('');
  const [collapsed, setCollapsed] = useState(new Set());
  const [addedColumn, setAddedColumn] = useState(null);
  const scrollRef = useRef(null);
  const focusAfterHide = useRef(null);
  const guideRef = useRef(null);
  const savingRef = useRef(false);
  const [feedback, setFeedback] = useState(null);
  const [resizing, setResizing] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const [dragging, setDragging] = useState(null);
  const draggedColumn = useRef(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [columnAnnouncement, setColumnAnnouncement] = useState('');
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const [structureScope, animateStructure] = useAnimate();
  useLayoutEffect(() => {
    if (!resizing?.anchor?.isConnected || !guideRef.current || !structureScope.current) return;
    guideRef.current.style.left = `${resizing.anchor.closest('th').getBoundingClientRect().right - structureScope.current.getBoundingClientRect().left}px`;
  }, [resizing, savedWidths, structureScope]);
  const previousStructure = useRef(visibleColumns.join());
  const reducedMotion = useReducedMotion();
  const structure = visibleColumns.join();
  useEffect(() => {
    if (previousStructure.current === structure) return;
    previousStructure.current = structure;
    if (!reducedMotion && structureScope.current) {
      const animation = animateStructure(structureScope.current, { opacity: [0.92, 1] }, { duration: 0.14, ease: 'easeOut' });
      return () => animation.stop();
    }
  }, [structure, reducedMotion, structureScope, animateStructure]);
  useEffect(() => {
    if (feedback?.status !== 'saved') return;
    const timer = setTimeout(() => setFeedback(null), 1800);
    return () => clearTimeout(timer);
  }, [feedback]);
  useLayoutEffect(() => {
    if (!focusAfterHide.current) return;
    scrollRef.current?.querySelector(`th[data-column-id="${focusAfterHide.current}"] .crm-column-trigger`)?.focus({ preventScroll: true });
    focusAfterHide.current = null;
  }, [visibleColumns]);
  const hideColumn = id => {
    if (requiredColumns.includes(id)) return;
    const remaining = visibleColumns.filter(c => c !== id);
    focusAfterHide.current = remaining[Math.min(visibleColumns.indexOf(id), remaining.length - 1)];
    onHideColumn(id);
  };
  const moveColumn = (id, reference, side) => {
    if (!reference || id === reference) return;
    onMoveColumn(id, reference, side);
    setColumnAnnouncement(`${TODAS_LAS_COLUMNAS.find(c => c.id === id)?.label}: columna movida ${side === 'left' ? 'antes' : 'después'} de ${TODAS_LAS_COLUMNAS.find(c => c.id === reference)?.label}.`);
  };
  const openColumnMenu = (header, column) => {
    setMenu({ type: 'column', anchor: header.querySelector('.crm-column-trigger'), column });
  };
  const endColumnDrag = () => { draggedColumn.current = null; setDragging(null); setDropTarget(null); };
  const columns = visibleColumns.map(id => TODAS_LAS_COLUMNAS.find(c => c.id === id)).filter(Boolean);
  const measuredHeaders = useCrmColumnHeaderWidths(scrollRef,columns);
  const widthOf = id => clampColumnWidth(id, savedWidths[id], advisorDisplay, measuredHeaders[id]);
  useLayoutEffect(() => {
    if (!addedColumn || !visibleColumns.includes(addedColumn.id)) return;
    const scroll = scrollRef.current;
    const sourceTable = [...(scroll?.querySelectorAll('table') || [])].find(table => table.getAttribute('aria-label') === addedColumn.tableLabel);
    const header = (sourceTable || scroll)?.querySelector(`th[data-column-id="${addedColumn.id}"]`);
    if (!header) return;
    const clip = scroll.getBoundingClientRect(), rect = header.getBoundingClientRect();
    const delta = rect.left < clip.left ? rect.left - clip.left - 12 : rect.right > clip.right ? rect.right - clip.right + 12 : 0;
    if (delta) scroll.scrollTo({ left: scroll.scrollLeft + delta, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    header.querySelector('button')?.focus({ preventScroll: true });
  }, [addedColumn, visibleColumns]);
  useEffect(() => {
    if (!addedColumn) return;
    const timer = setTimeout(() => setAddedColumn(null), 1600);
    return () => clearTimeout(timer);
  }, [addedColumn]);
  const addColumn = (id, reference, side) => { onAddColumn(id, reference, side); setAddedColumn({ id, tableLabel: menu?.anchor?.closest('table')?.getAttribute('aria-label') }); };

  const groups = useMemo(() => {
    if (agrupacionConfig.columna === 'NINGUNO') return [{ key: 'ALL', items: ventas }];
    if (Array.isArray(serverGroups)) return groupPageRows(ventas,serverGroups,agrupacionConfig,asesores);
    const id = agrupacionConfig.columna.toLowerCase();
    const map = new Map();
    if (agrupacionConfig.mostrarVacios) {
      const labels = id === 'estado' ? ESTADOS.map(s => s.label) : id === 'asesor' ? asesores.map(a => a.nombre) : id === 'plan' ? planes.map(p => p.nombre) : [];
      labels.forEach(label => map.set(label, []));
    }
    ventas.forEach(v => { const label = valorColumna(v, id) || 'Sin valor'; if (!map.has(label)) map.set(label, []); map.get(label).push(v); });
    const rows = [...map].map(([key, items]) => ({ key, label: key, items }));
    if (agrupacionConfig.orden === 'FLUJO' && id === 'estado') rows.sort((a, b) => ESTADOS.findIndex(s => s.label === a.label) - ESTADOS.findIndex(s => s.label === b.label));
    if (agrupacionConfig.orden !== 'FLUJO') rows.sort((a, b) => a.label.localeCompare(b.label, 'es') * (agrupacionConfig.orden === 'DESC' ? -1 : 1));
    return rows;
  }, [ventas, agrupacionConfig, asesores, planes, serverGroups]);

  function toggleRow(id) { const next = new Set(selectedIds); if (next.has(id)) next.delete(id); else next.add(id); setSelectedIds(next); }
  async function savePatch(venta, columnId, payload, restoreFocus = true) {
    if(readOnly)return false;
    if (payload.estadoVenta && !payload.transicion && requiereDialogoEstado(venta,payload.estadoVenta)) {
      setMenu(null); setTransition({ venta, destino:payload.estadoVenta, columnId, payload, restoreFocus });
      return false;
    }
    if (savingRef.current || mutationPending) return false;
    savingRef.current = true;
    const focused = document.activeElement;
    setSaving(true);
    setSaveError('');
    setFeedback({ id: venta.id, column: columnId, status: 'saving' });

    // Validar versión estricta antes de invocar la red
    if (!isValidVersion(venta?.version)) {
      savingRef.current = false;
      setSaving(false);
      const errorMsg = 'La versión de la orden no es válida para guardar cambios (control de concurrencia optimista).';
      setSaveError(errorMsg);
      setFeedback({ id: venta.id, column: columnId, status: 'error' });
      onCellNotice({ type: 'error', title: 'Error de versión', description: errorMsg });
      return false;
    }

    // Construir payload parcial canónico con versión original
    const patchPayload = {
      version: Number(venta.version),
      ...payload,
    };

    // Mapear comentario a observaciones para persistencia REST
    if (patchPayload.comentario !== undefined && patchPayload.observaciones === undefined) {
      patchPayload.observaciones = patchPayload.comentario;
    }
    if (typeof patchPayload.observaciones === 'string') {
      patchPayload.observaciones = patchPayload.observaciones.trim();
    }
    try {
      await onActualizarVenta(venta.id, patchPayload, venta);
      setFeedback({ id: venta.id, column: columnId, status: 'saved' });
      setEditor(null);
      setMenu(null);
      if (restoreFocus) requestAnimationFrame(() => {
        const cell = [...(scrollRef.current?.querySelectorAll('tbody tr') || [])]
          .find(row => row.dataset.orderId === String(venta.id))
          ?.querySelector(`td[data-column-id="${columnId}"] button`);
        if (focused?.isConnected) focused.focus({ preventScroll: true });
        else cell?.focus({ preventScroll: true });
      });
      return true;
    } catch (error) {
      const isConflict = error?.status === 409 || error?.code === 'VENTAS_CONCURRENCY_CONFLICT';
      const isForbidden = error?.status === 403 || error?.code === 'ACCESS_DENIED';
      const isDuplicate = error?.code === 'ORDER_DUPLICATE';

      const errorMsg = isConflict
        ? 'Conflicto de versión: la orden fue modificada por otro usuario. Recarga la tabla para ver los datos más recientes.'
        : isForbidden
        ? 'No tienes permisos para modificar este campo en esta orden.'
        : isDuplicate
        ? 'Ese número de orden ya existe.'
        : (error?.message || 'No se pudo guardar. Intenta nuevamente.');

      setSaveError(errorMsg);
      setFeedback({ id: venta.id, column: columnId, status: 'error' });
      onCellNotice({
        type: 'error',
        title: isConflict ? 'La orden cambió después de abrirla' : 'Error al guardar',
        description: errorMsg,
      });
      // En conflicto 409 o error: NO reintentar automáticamente ni cerrar el editor de comentario para preservar el borrador
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }
  function save(venta, field, value, restoreFocus = true) {
    if (field === 'clienteNumeroDocumento' || field === 'numeroOrden') {
      const msg = field === 'numeroOrden' ? 'El N° de Orden es de solo lectura.' : 'El DNI es de solo lectura.';
      setSaveError(msg);
      onCellNotice({ type: 'warning', title: 'Campo de solo lectura', description: msg });
      return false;
    }
    const textField=TEXT_CELL_FIELDS[field];
    if (textField) {
      if (textField.numeric && !/^\d{9}$/.test(value)) {
        setSaveError('Escribe un número de 9 dígitos.');
        return false;
      }
      return savePatch(venta, field, { [textField.field]:value }, restoreFocus);
    }
    if (field === 'estadoVenta') {
      return savePatch(venta, 'estado', { estadoVenta: value }, restoreFocus);
    }
    return false;
  }
  const closeMenu = () => { if (!saving) { setMenu(null); setSaveError(''); } };
  const openCellMenu = (event, column, venta) => {
    if (readOnly || editor || savingRef.current || event.target.closest('input,textarea,[contenteditable="true"]')) return;
    event.preventDefault();
    setSaveError('');
    setMenu({ type: 'cell', anchor: event.currentTarget, column, venta });
  };
  function cell(venta, column) {
    const value = valorColumna(venta, column.id);
    if (readOnly && column.id === 'estado') {
      const style=getEstadoStyle(venta.estadoVenta);
      return <CrmStatusFill background={style.bg} color={style.text}>{style.label}</CrmStatusFill>;
    }
    if(readOnly&&!['orden','asesor','creacion'].includes(column.id))return <span className="crm-plain-cell">{value||'—'}</span>;
    if (column.id === 'estado') {
      const style = getEstadoStyle(venta.estadoVenta);
      return <CrmStatusFill className="seguimiento-status" background={style.bg} color={style.text}
        disabled={saving} aria-label={`Cambiar estado de orden ${venta.numeroOrden}`} aria-expanded={menu?.venta?.id === venta.id && menu.type === 'estado'}
        onClick={e => setMenu({ type: 'estado', anchor: e.currentTarget, venta })}>{style.label}</CrmStatusFill>;
    }
    if (column.id === 'asesor') {
      return <SeguimientoAdvisorChip name={value} advisor={asesores.find(a => a.id === venta.asesorId)} nickname={venta.asesorAlias} display={advisorDisplay} />;
    }
    if (column.id === 'creacion') {
      const date = creationDate(value, now), time = tableTime(venta.horaCreacion);
      return <div className="crm-date-cell crm-creation-date" title={[tableDate(value).label, time].filter(Boolean).join(' · ')}><time dateTime={date.iso || undefined}>{date.label}</time>{time && <small>{time}</small>}</div>;
    }
    if (column.id === 'entrega') {
      const date = deliveryPresentation(venta, now);
      return <CrmDateChip value={date.iso} fallback="Sin fecha" tone={{ delivered:'solid', elapsed:'dark', pending:'neutral', empty:'muted' }[date.tone]} disabled={saving} title={tableDate(value).label} aria-description={{ delivered: 'Entregada: orden activada', elapsed: 'La fecha de entrega ya pasó', pending: 'Entrega pendiente', empty: 'Sin fecha de entrega' }[date.tone]} aria-label={`Cambiar fecha de entrega de orden ${venta.numeroOrden}: ${date.label}`} aria-expanded={menu?.type === 'entrega' && menu.venta.id === venta.id}
        onClick={e => { setSaveError(''); setMenu({ type: 'entrega', anchor: e.currentTarget, venta }); }} />;
    }
    if (column.id === 'plan') {
      const plan = tablePlan(value,venta.precioPlan);
      return <CrmTooltip text={plan.fullName || 'Sin plan'}><button type="button" disabled={saving} className="crm-plan-cell" aria-haspopup="dialog" aria-label={`Cambiar plan de orden ${venta.numeroOrden}: ${plan.fullName || 'Sin plan'}`} aria-expanded={menu?.type === 'plan' && menu.venta.id === venta.id} onClick={e => setMenu({ type: 'plan', anchor: e.currentTarget, venta })}><span className="crm-plan-copy"><span>{plan.label}</span>{plan.detail && <small>{plan.detail}</small>}</span></button></CrmTooltip>;
    }
    if (['operador','modalidad'].includes(column.id)) {
      return <button type="button" className="crm-edit-cell" disabled={saving||!catalogosMoviles}
        aria-label={`Cambiar ${column.label} de orden ${venta.numeroOrden}`} aria-expanded={menu?.type==='comercial'&&menu.column.id===column.id&&menu.venta.id===venta.id}
        onClick={event=>{setSaveError('');setMenu({type:'comercial',anchor:event.currentTarget,column,venta});}}>{value||'—'}</button>;
    }
    if (column.id === 'orden') {
      return (
        <div className="crm-order-cell">
          <button type="button" className="crm-plain-cell crm-order-link" aria-label={`Abrir orden ${venta.numeroOrden}`} disabled={saving} onClick={() => onVerDetalle(venta)}>{value || '—'}</button>
          <CrmTooltip text="Abrir detalle">
            <button
              type="button"
              disabled={saving}
              className="crm-order-open"
              aria-label={`Abrir detalle de orden ${venta.numeroOrden}`}
              onClick={() => onVerDetalle(venta)}
            >
              <Expand size={14} aria-hidden="true" />
            </button>
          </CrmTooltip>
        </div>
      );
    }
    if (column.id === 'dni') {
      return <span className="crm-plain-cell crm-dni-cell" title="DNI (solo lectura)">{value || '—'}</span>;
    }
    if (TEXT_CELL_FIELDS[column.id]) {
      const field = column.id;
      const textField=TEXT_CELL_FIELDS[field];
      const editing = editor?.id === venta.id && editor.field === field;
      if (editing) {
        return (
          <SeguimientoInlineEditor
            key={venta.id + field}
            label={`Editar ${column.label}`}
            value={editor.value}
            initialValue={value}
            numeric={Boolean(textField.numeric)}
            maxLength={textField.maxLength}
            saving={saving}
            error={saveError}
            onChange={next => { setEditor({ ...editor, value: next }); setSaveError(''); }}
            onSave={(next, reason) => save(venta, field, next, reason === 'enter')}
            onCancel={restoreFocus => {
              setEditor(null);
              setSaveError('');
              setFeedback(null);
              if (restoreFocus) {
                requestAnimationFrame(() => {
                  scrollRef.current?.querySelector(`tr[data-order-id="${venta.id}"] td[data-column-id="${field}"] button`)?.focus({ preventScroll: true });
                });
              }
            }}
          />
        );
      }
      const edit = (
        <button
          type="button"
          disabled={saving}
          className={`crm-edit-cell ${['comentario','observaciones'].includes(field)?'crm-comment-cell':''}`}
          aria-label={`Editar ${column.label} de orden ${venta.numeroOrden}`}
          onClick={() => { setEditor({ id: venta.id, field, value }); setSaveError(''); }}
        >
          {value || '—'}
        </button>
      );
      return <CrmTooltip text={value} onlyIfTruncated>{edit}</CrmTooltip>;
    }
    return <span className="crm-plain-cell" title={value}>{value || '—'}</span>;
  }

  const grouped = agrupacionConfig.columna !== 'NINGUNO' && !isLoading && !error && ventas.length > 0;
  const tableWidth = 40 + 48 + columns.reduce((sum, c) => sum + widthOf(c.id), 0);
  const groupStyle = label => {
    const state = agrupacionConfig.columna === 'ESTADO' ? ESTADOS.find(s => s.label === label)?.id : null;
    return {
      CREADA: { color: '#0073EA', icon: 'f274_6897_imgChevron1' },
      PENDIENTE: { color: '#676879', icon: 'chevron' },
      EN_CAMINO: { color: '#FDAB3D', icon: 'f274_6897_imgChevron2' },
      ACTIVADA: { color: '#00CA72', icon: 'f274_6897_imgChevron3' },
      CANCELADA: { color: '#ED3861', icon: 'f274_6897_imgChevron4' },
    }[state] || { color: '#0073EA', icon: 'f274_6897_imgChevron1' };
  };
  function table(items, label) {
    const allSelected = items.length > 0 && items.every(v => selectedIds.has(v.id));
    const someSelected = items.some(v => selectedIds.has(v.id));
    const tableLabel = label ? `Órdenes: ${label}` : 'Órdenes de seguimiento';
    return <table className="seguimiento-table crm-row-interactions crm-cell-focus-table" style={{ width: tableWidth }} aria-label={tableLabel}>
      <colgroup><col style={{ width: 40 }} />{columns.map(c => <col key={c.id} style={{ width: widthOf(c.id) }} />)}<col style={{ width: 48 }} /></colgroup>
      <thead><tr className="seguimiento-table-heading"><th className="crm-check-cell"><FigmaCheckbox
        aria-label={label ? `Seleccionar todas las órdenes del grupo ${label}` : 'Seleccionar todas las órdenes de esta página'}
        checked={allSelected} indeterminate={someSelected && !allSelected} disabled={isLoading || isUpdating || !items.length}
        onChange={() => setSelectedIds(seleccionarPagina(selectedIds, items))} /></th>
        {columns.map(c => {
          const direction = criteriosOrden.find(criterion => criterion.columna === c.id)?.direccion;
          const defaultCreationSort = c.id === 'creacion' && criteriosOrden.length === 1 && direction === 'DESC';
          const colFiltered = Boolean(columnFilters[c.id]?.length || activeQuickFilters?.[c.id]);
          return <th key={c.id} data-column-id={c.id} data-column-align={c.align} data-filtered={colFiltered || undefined} draggable={!resizing} data-drop-side={dropTarget?.id === c.id ? dropTarget.side : undefined}
            onContextMenu={e => { e.preventDefault(); openColumnMenu(e.currentTarget, c); }}
            onKeyDown={e => {
              if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); openColumnMenu(e.currentTarget, c); }
              if (e.altKey && ['ArrowLeft', 'ArrowRight'].includes(e.key) && !e.target.closest('.crm-column-resizer')) {
                e.preventDefault(); const direction = e.key === 'ArrowLeft' ? -1 : 1;
                moveColumn(c.id, visibleColumns[visibleColumns.indexOf(c.id) + direction], direction < 0 ? 'left' : 'right');
              }
            }}
            onDragStart={e => {
              if (e.target.closest('.crm-column-resizer, .crm-column-trigger, .crm-column-sort')) { e.preventDefault(); return; }
              draggedColumn.current = c.id; setDragging(c.id); setMenu(null); setDropTarget(null);
              e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.id);
            }} onDragEnd={endColumnDrag}
            onDragOver={e => {
              if (!draggedColumn.current || draggedColumn.current === c.id) return;
              e.preventDefault(); e.dataTransfer.dropEffect = 'move';
              const rect = e.currentTarget.getBoundingClientRect();
              setDropTarget({ id: c.id, side: e.clientX < rect.left + rect.width / 2 ? 'left' : 'right' });
              const scroll = scrollRef.current, clip = scroll?.getBoundingClientRect();
              if (clip && (e.clientX < clip.left + 32 || e.clientX > clip.right - 32)) scroll.scrollLeft += e.clientX < clip.left + 32 ? -24 : 24;
            }} onDrop={e => {
              if (!draggedColumn.current || draggedColumn.current === c.id) return;
              e.preventDefault(); const rect = e.currentTarget.getBoundingClientRect();
              moveColumn(draggedColumn.current, c.id, e.clientX < rect.left + rect.width / 2 ? 'left' : 'right'); endColumnDrag();
            }}
            aria-sort={criteriosOrden[0]?.columna === c.id ? (direction === 'ASC' ? 'ascending' : 'descending') : undefined} className={`${addedColumn?.id === c.id ? 'crm-column-added' : ''} ${c.id === 'orden' ? 'crm-identity-cell' : ''} ${resizing?.id === c.id ? 'is-resizing' : ''} ${dragging === c.id ? 'is-dragging-column' : ''}`}>
          <CrmColumnHeading label={c.label} direction={direction} sorted={!!direction&&!defaultCreationSort} filtered={colFiltered} onSort={canSortColumn(c.id)?next=>onColumnSort(c.id,next):undefined}
            menuOpen={menu?.type==='column'&&menu.column?.id===c.id&&menu.anchor?.closest('table')?.getAttribute('aria-label')===tableLabel}
            onMenu={e=>setMenu({type:'column',anchor:e.currentTarget,column:c})}/>
          <ColumnResizeHandle column={c} width={widthOf(c.id)} bounds={columnBounds(c.id,advisorDisplay,measuredHeaders[c.id])} onChange={onColumnWidthChange} onStart={(id, anchor) => { setResizing({ id, anchor }); setMenu(null); }} onEnd={() => setResizing(null)} /></th>;
        })}
        <th className="crm-add-column-cell"><CrmTooltip text="Añadir columna"><button type="button" className="crm-add-column-button" aria-label="Añadir columna" aria-haspopup="dialog" aria-expanded={menu?.type === 'add'} onClick={e => setMenu({ type: 'add', anchor: e.currentTarget })}><Plus size={16} strokeWidth={1.6} aria-hidden="true" /></button></CrmTooltip></th>
      </tr></thead>
      <tbody>
        {isLoading ? Array.from({ length: 10 }, (_, i) => <tr className="crm-skeleton-row" key={i}>{Array.from({ length: columns.length + 2 }, (_, j) => <td key={j}><span /></td>)}</tr>) :
          !error && items.map(venta => <tr key={venta.id} data-order-id={venta.id} className={selectedIds.has(venta.id) ? 'is-selected' : ''}>
            <td className="crm-check-cell"><FigmaCheckbox aria-label={`Seleccionar orden ${venta.numeroOrden}`} checked={selectedIds.has(venta.id)} onChange={() => toggleRow(venta.id)} /></td>
            {columns.map(c => {
              const state = feedback?.id === venta.id && feedback.column === c.id ? feedback.status : '';
              const active = menu?.venta?.id === venta.id && (menu.type === c.id || (['cell','comercial'].includes(menu.type) && menu.column.id === c.id));
              const editing = editor?.id === venta.id && c.id === editor.field;
              return <td key={c.id} data-column-id={c.id} data-column-align={c.align} tabIndex={TEXT_CELL_FIELDS[c.id] || ['asesor', 'orden', 'estado', 'entrega', 'plan'].includes(c.id) ? -1 : 0}
                onContextMenu={event => openCellMenu(event, c, venta)} onKeyDown={event => {
                  if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) openCellMenu(event, c, venta);
                }} className={`${c.id === 'estado' ? 'crm-status-cell' : ''} ${c.id === 'orden' ? 'crm-identity-cell' : ''} ${addedColumn?.id === c.id ? 'crm-column-added' : ''} ${active ? 'is-active-cell' : ''} ${editing ? 'is-editing-cell' : ''} ${state ? `is-${state}-cell` : ''}`}>
                {cell(venta, c)}{state && <span className={`crm-cell-feedback ${state}`} role="status" aria-label={state === 'saving' ? 'Guardando cambio' : state === 'saved' ? 'Cambio guardado' : 'Error al guardar'}>{state === 'saving' ? <LoaderCircle size={12} className="crm-spinner" aria-hidden="true" /> : state === 'saved' ? <Check size={12} aria-hidden="true" /> : '!'}</span>}
              </td>;
            })}
            <td className="crm-add-column-cell" />
          </tr>)}
      </tbody>
    </table>;
  }

  return <div className={`seguimiento-table-card ${resizing ? 'is-resizing-table' : ''} ${grouped ? 'is-grouped' : ''} ${!isLoading && (error || !ventas.length) ? 'has-table-state' : ''}`} aria-busy={isLoading || isUpdating}>
    <div className="seguimiento-table-scroll" ref={scrollRef}>
      <div className="crm-table-content" ref={structureScope} style={{ width: tableWidth, minWidth: tableWidth }}>
        {resizing && <span className="crm-column-resize-guide" ref={guideRef} aria-hidden="true" />}
        {grouped ? groups.map(group => {
          const style = groupStyle(group.label);
          const expanded = !collapsed.has(group.key);
          return <section className="crm-table-group" key={group.key} style={{ '--group-color': style.color }}>
            <button type="button" className="crm-table-group-title" aria-label={`${group.label}, ${group.total ?? group.items.length} órdenes en total, ${group.items.length} en esta página`}
              aria-expanded={expanded} onClick={() => { const next = new Set(collapsed); if (expanded) next.add(group.key); else next.delete(group.key); setCollapsed(next); }}>
              <FigmaIcon name={style.icon} /><span>{group.label}</span><small>{group.total ?? group.items.length} órdenes{group.total > group.items.length ? ` · ${group.items.length} en esta página` : ''}</small>
            </button>
            <CrmMotion><AnimatePresence initial={false}>{expanded && <MotionDiv className="crm-table-group-grid" key="grid" initial={{ height: reducedMotion ? 'auto' : 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: reducedMotion ? 'auto' : 0, opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.16, ease: 'easeOut' }}>{table(group.items, group.label)}</MotionDiv>}</AnimatePresence></CrmMotion>
          </section>;
        }) : table(ventas)}
      </div>
    </div>
    {isLoading && <div className="crm-table-loading" role="status"><FigmaIcon name="f368_4320_imgCargaIndicador" className="crm-spinner" />Cargando órdenes…</div>}
    {!isLoading && (error || !ventas.length) && <div className="crm-table-state-area"><SeguimientoTableState kind={error ? 'error' : emptyKind} mes={mes} onRetry={onRetry} onClear={onClear} onPeriod={onPeriod} onRegister={onRegister} /></div>}
    <div className="seguimiento-pagination"><div><span>Mostrar:</span><CrmDropdown size="pagination" label="Órdenes por página" value={pagination.pageSize || 10} options={[10, 25, 50, 100].map(n => ({ value: n, label: String(n) }))} onValueChange={value => onPageSizeChange(Number(value))} /></div>
      <div><span aria-live="polite">Pág. {pagination.page || 1} de {pagination.totalPages || 1}</span><button type="button" aria-label="Página anterior" className="seguimiento-page-button" disabled={isLoading || isUpdating || (pagination.page || 1) <= 1} onClick={() => onPageChange(pagination.page - 1)}><FigmaIcon name="previous" /></button>
        <button type="button" aria-label="Página siguiente" className="seguimiento-page-button" disabled={isLoading || isUpdating || (pagination.page || 1) >= (pagination.totalPages || 1)} onClick={() => onPageChange(pagination.page + 1)}><FigmaIcon name="next" /></button></div>
    </div>

    <CrmMotion><AnimatePresence>{selectedIds.size > 0 && <MotionDiv className="crm-selection-bar" role="region" aria-label="Acciones de órdenes seleccionadas"
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: reducedMotion ? 0 : 0.14 }}>
      <strong className="crm-selection-count">{selectedIds.size}</strong><span className="crm-selection-label">órdenes seleccionadas</span>
      <CrmButton onClick={onCopy}><Copy size={16} aria-hidden="true" />Copiar</CrmButton>
      {onOpenExportarModal&&<CrmButton onClick={onOpenExportarModal}><FileDown size={16} aria-hidden="true" />Exportar</CrmButton>}
      {onOpenArchivarModal&&<CrmButton onClick={onOpenArchivarModal}><Archive size={16} aria-hidden="true" />Archivar</CrmButton>}
      <CrmButton className="crm-icon-button" aria-label="Quitar selección" onClick={() => setSelectedIds(new Set())}><X size={16} aria-hidden="true" /></CrmButton>
    </MotionDiv>}</AnimatePresence></CrmMotion>

    <span className="sr-only" role="status" aria-live="polite">{columnAnnouncement}</span>
    {transition && <VentaEstadoDialog key={transition.venta.id+'-'+transition.destino} venta={transition.venta} destino={transition.destino}
      onClose={()=>setTransition(null)} onSave={patch=>savePatch(transition.venta,transition.columnId,{...transition.payload,...patch},transition.restoreFocus)} />}
    <AnimatePresence>{menu?.type === 'cell' && <SeguimientoCellMenu key={menu.venta.id + '-' + menu.column.id} anchor={menu.anchor} column={menu.column} venta={menu.venta} period={mes} planes={planes} saving={saving} error={saveError}
      onClose={closeMenu} onSave={patch => savePatch(menu.venta, menu.column.id, patch)} onFilter={onColumnFilter} onNotice={onCellNotice} />}</AnimatePresence>
    <AnimatePresence>{menu && ['column', 'add'].includes(menu.type) && <SeguimientoColumnMenu requiredColumns={requiredColumns} key={menu.column?.id || 'add'} anchor={menu.anchor} column={menu.column} visibleColumns={visibleColumns} canShowColumn={canShowColumn} filterCatalogs={{asesores,planes,ubigeo}} selectedValues={columnFilters[menu.column?.id] || []}
      onClose={closeMenu} onFilter={onColumnFilter} onSort={onColumnSort} onGroup={onColumnGroup} onHide={hideColumn} onAdd={addColumn} onMove={moveColumn} advisorDisplay={advisorDisplay} onAdvisorDisplayChange={onAdvisorDisplayChange} />}</AnimatePresence>
    <AnimatePresence>{menu?.type === 'estado' && <CrmPopover key="estado" anchor={menu.anchor} onClose={closeMenu} width={196} gap={9} arrow focusOnOpen className="crm-status-menu" label="Cambiar estado">
      <CrmOptionList variant="status" label="Estados de venta" disabled={saving} value={ESTADOS.find(s=>s.id===estadoId(menu.venta.estadoVenta))?.value}
        options={ESTADOS.map(s=>({value:s.value,label:s.label,background:s.id==='PENDIENTE'?'#C5C8CA':s.color,color:s.id==='PENDIENTE'?'#323338':'#fff',disabled:s.restSupported===false&&getConfiguredApiMode()==='rest',title:s.restSupported===false&&getConfiguredApiMode()==='rest'?'Este estado todavía no está disponible para edición.':undefined}))}
        onSelect={value=>save(menu.venta,'estadoVenta',value)} onClose={()=>{const anchor=menu.anchor;closeMenu();anchor.focus();}}/>
      {saveError && <p role="alert">{saveError}</p>}
    </CrmPopover>}</AnimatePresence>
    <AnimatePresence>{menu?.type === 'entrega' && <CrmPopover key={'entrega-' + menu.venta.id} anchor={menu.anchor} onClose={closeMenu} width={276} gap={9} arrow focusOnOpen className="crm-delivery-menu" label="Cambiar fecha de entrega">
      <SeguimientoDeliveryCalendar value={menu.venta.fechaEntrega} saving={saving} error={saveError} onSave={iso => savePatch(menu.venta, 'entrega', { fechaEntrega: iso })} />
    </CrmPopover>}</AnimatePresence>
    <AnimatePresence>{menu?.type === 'plan' && <CrmPopover key="plan" anchor={menu.anchor} onClose={closeMenu} width={224} gap={6} label="Cambiar plan" className="crm-standard-dropdown">
      <CrmOptionList label="Planes" options={planes.map(plan => ({ value: plan.id, label: plan.nombre }))} value={menu.venta.planId || planes.find(plan => plan.nombre === valorColumna(menu.venta, 'plan'))?.id} disabled={saving}
        onClose={() => { const anchor = menu.anchor; closeMenu(); anchor.focus(); }} onSelect={async id => {
        const plan = planes.find(p => p.id === id);
        await savePatch(menu.venta, 'plan', { planId: plan.id, nombrePlan: plan.nombre, precioPlan: plan.precioMensual });
      }} />{saveError && <p role="alert">{saveError}</p>}
    </CrmPopover>}</AnimatePresence>
    <AnimatePresence>{menu?.type==='comercial'&&<CrmPopover key="comercial" anchor={menu.anchor} onClose={closeMenu} width={224} align="center" label={`Cambiar ${menu.column.label}`} className="crm-standard-dropdown">
      <CrmOptionList label={menu.column.label} disabled={saving} value={menu.venta[menu.column.id==='operador'?'operadorCedente':'modalidad']}
        options={(catalogosMoviles?.[menu.column.id==='operador'?'operadoresCedentes':'modalidades']||[]).map(value=>({value,label:value}))}
        onClose={closeMenu} onSelect={value=>savePatch(menu.venta,menu.column.id,{[menu.column.id==='operador'?'operadorCedente':'modalidad']:value})}/>
      {saveError&&<p role="alert">{saveError}</p>}
    </CrmPopover>}</AnimatePresence>
  </div>;
}
