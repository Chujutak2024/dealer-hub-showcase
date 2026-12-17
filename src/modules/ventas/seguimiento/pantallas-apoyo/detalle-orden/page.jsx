import { hasCapability } from '../../../../../core/auth/workspaceAccess.js';
import { useAdminSession } from '../../../../../core/auth/adminSessionContext.js';
import { AdvisorIdentity } from '../../../components/AdvisorIdentity.jsx';
import { routeTo } from '../../../../../app/routes.js';
import { CrmReadOnlyField, CrmTextarea } from '../../../../../core/ui/fields/CrmFields.jsx';
import { CrmDropdown } from '../../../../../core/ui/fields/CrmDropdown.jsx';
import { normalizarTelefonoMovil } from '../../../../../shared/utils/formatters.js';
import { VentaEstadoDialog } from '../../components/VentaEstadoDialog.jsx';
import { requiereDialogoEstado } from '../../../domain/ventaTransicion.js';
import { ESTADOS } from '../../../domain/seguimientoModel.js';
import { useEffect, useState } from 'react';
import { diferenciasFichaCliente } from './domain/fichaCliente.js';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ventasApi, invalidateVentasCache } from '../../../../../core/api/ventasApi.js';
import { getConfiguredApiMode, requestJson } from '../../../../../core/api/httpClient.js';
import { useQuery } from '@tanstack/react-query';
import { FigmaIcon } from '../../../../../core/ui/FigmaIcon.jsx';
import { CrmButton } from '../../../../../core/ui/atoms/CrmButton.jsx';
import { CrmDialog } from '../../../../../core/ui/overlays/CrmDialog.jsx';
import { VentaField } from '../../components/VentaField.jsx';
import { option, opcionesUbigeo } from '../../../domain/ventaOptions.js';
import { SeguimientoNotice } from '../../components/SeguimientoNotice.jsx';
import { getEstadoStyle } from '../../../domain/ventaStatusStyle.js';
import { tableTime, tableDate } from '../../../domain/tablePresentation.js';
import { formFromVenta, FRANJAS, CEDENTES_VALIDOS, MODALIDADES_VALIDAS, OPERACIONES_VALIDAS } from '../../../domain/ventaForm.js';
import { ejecutarGuardadoDetalleOrden, TAB_FIELDS } from './domain/drawerSaveFlow.js';
import { loadInitialData } from '../../../../../core/ui/initialLoading.js';
import { VentasSkeleton } from '../../components/VentasSkeleton.jsx';
import { CrmLoadingTransition } from '../../../../../core/ui/CrmLoadingTransition.jsx';
import { DATOS_ESCRITOS_EN_ORDEN } from '../../../../../shared/utils/clienteOrden.js';
import { CATALOGOS_SOLO_LECTURA, mensajeCargaOrden, notaOrigenContacto } from './domain/cargaOrden.js';

const TIPO_DOCUMENTO_LABELS = Object.freeze({ DNI: 'DNI', CE: 'Carné de Extranjería', PASS: 'Pasaporte' });
const OPERACION_LABELS = Object.freeze({ LINEA_NUEVA: 'Línea nueva', PORTABILIDAD: 'Portabilidad', RENOVACION: 'Renovación', MIGRACION: 'Migración' });
const MODALIDAD_LABELS = Object.freeze({ CONTROL: 'Control', POSTPAGO: 'Postpago', PREPAGO: 'Prepago' });
const formatEnum = (map, value) => !value ? '—' : map[value] || (String(value).charAt(0).toUpperCase() + String(value).slice(1).toLowerCase());
const formatFecha = value => value ? tableDate(value).label : '—';
const formatPlanTarifa = venta => {
  const nombre = venta?.nombrePlan || '—';
  if (!venta?.precioPlan || /s\/\s*\d/i.test(nombre)) return nombre;
  return `${nombre} · S/ ${Number(venta.precioPlan).toFixed(2)}`;
};

const DETAIL_FIELD_LIMITS = Object.freeze({
  clienteNombre: 200,
  clienteTelefono: 20,
  clienteCorreo: 254,
  telefonoPortar: 9,
  direccionEntrega: 300,
  referenciaEntrega: 300,
  observaciones: 2000,
});
const dates = value => value ? new Date(value.includes('T') ? value : value + 'T12:00:00').toLocaleString('es-PE', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';

export function DetalleOrdenPage() {
  const {user}=useAdminSession();
  const canEditCap=user.capacidades?.includes('ventas:editar'),canState=user.capacidades?.includes('ventas:cambiar_estado');
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [venta, setVenta] = useState(null);
  const [form, setForm] = useState(null);
  const [catalogs, setCatalogs] = useState({ planes: [], ubigeo: [] });
  const [loading, setLoading] = useState(true);
  const [loadedId, setLoadedId] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [catalogsError, setCatalogsError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const canEdit = canEditCap && !catalogsError;
  const [tab, setTab] = useState('Cliente');
  const [errors, setErrors] = useState({});
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [comment, setComment] = useState('');
  const [activityFilter, setActivityFilter] = useState('Todo');
  const [notice, setNotice] = useState(null);
  const [transition, setTransition] = useState(null);
  const migration = useQuery({
    queryKey: [user.id, 'detalle-migracion', id],
    queryFn: ({ signal }) => requestJson('/api/v1/ventas/' + encodeURIComponent(id) + '/migracion', { signal }),
    enabled: loadedId === id && (venta?.operacion ?? venta?.tipoOperacion) === 'MIGRACION',
  });
  const capture = useQuery({
    queryKey: [user.id, 'reglas-registro', id],
    queryFn: ({ signal }) => requestJson('/api/v1/ventas/' + encodeURIComponent(id) + '/reglas-registro', { signal }),
    enabled: Boolean(id && venta && getConfiguredApiMode() === 'rest'),
    retry: false,
  });
  useEffect(() => {
    let active = true;
    loadInitialData(() => Promise.all([ventasApi.obtenerVentaPorId(id), ventasApi.listarPlanes().catch(() => null), ventasApi.listarUbigeo().catch(() => null)]))
      .then(([v, planes, ubigeo]) => { if (active) { setVenta(v); setForm(v ? formFromVenta(v) : null); setCatalogs({ planes: planes || [], ubigeo: ubigeo || [] }); setCatalogsError(!planes || !ubigeo); setLoadError(null); setLoading(false); setLoadedId(id); } })
      .catch(error => { if (active) { setVenta(null); setLoadError(mensajeCargaOrden(error)); setLoading(false); setLoadedId(id); } });
    return () => { active = false; };
  }, [id, reloadKey]);
  const isRestMode = getConfiguredApiMode() === 'rest';
  const original = venta ? formFromVenta(venta) : {};
  const changed = form ? Object.keys(form).filter(key => form[key] !== original[key]) : [];
  const dirty = changed.length > 0;
  const back = () => location.state?.backgroundLocation ? navigate(-1) : navigate(routeTo('sales'), { replace: true });
  const close = () => dirty ? setConfirm(true) : back();
  const status = getEstadoStyle(venta?.estadoVenta);
  async function guardarEstado(patch) {
    if (!canState || busy || dirty || !venta) return false;
    setBusy(true);
    try {
      const updated = await ventasApi.actualizarVenta(id,{...patch,version:venta.version});
      setVenta(updated); setForm(formFromVenta(updated));
      window.dispatchEvent(new Event('seguimiento-updated'));
      setNotice({type:'success',title:'Estado actualizado',description:'Se guardaron el estado y sus datos asociados.'});
      return true;
    } catch (error) {
      setNotice({type:'error',title:error?.status===409?'La orden cambió':'No se guardó el estado',description:error?.status>=500?'El servidor no pudo completar el cambio.':error?.message||'Intenta nuevamente.'});
      throw error;
    } finally { setBusy(false); }
  }
  async function seleccionarEstado(value) {
    if (!canState || value===venta.estadoVenta || busy || dirty) return;
    if (requiereDialogoEstado(venta,value)) { setTransition(value); return; }
    try { await guardarEstado({estadoVenta:value}); } catch { /* El aviso conserva el error. */ }
  }
  const creationTime = tableTime(venta?.horaCreacion);
  function change(key, value) {
    if (!canEdit || busy) return;
    setForm(prev => ({ ...prev, [key]: value, ...(key === 'departamento' ? { provincia: '', distrito: '' } : {}), ...(key === 'provincia' ? { distrito: '' } : {}) }));
    setErrors(prev => { const next = { ...prev }; delete next[key]; return next; }); setFailed(false);
  }
  async function save() {
    if (!canEdit || !dirty || busy) return;
    await ejecutarGuardadoDetalleOrden({
      id,
      venta,
      form,
      changed,
      catalogs,
      tabFields: TAB_FIELDS,
      ventasApiInstance: ventasApi,
      setErrors,
      setTab,
      setBusy,
      setFailed,
      setConflict,
      setNotice,
      setVenta,
      setForm,
      formFromVenta,
      onUpdated: () => window.dispatchEvent(new Event('seguimiento-updated')),
    });
  }
  async function reloadFromServerAndDiscard() {
    setBusy(true);
    try {
      await invalidateVentasCache();
      const fresh = await ventasApi.obtenerVentaPorId(id);
      if (fresh) {
        setVenta(fresh);
        setForm(formFromVenta(fresh));
        setErrors({});
        setConflict(null);
        setNotice({ type: 'success', title: 'Orden recargada', description: 'Se obtuvo la versión más reciente del servidor.' });
      }
    } catch {
      setNotice({ type: 'error', title: 'Error recargando', description: 'No se pudo obtener la orden actualizada.' });
    } finally {
      setBusy(false);
    }
  }
  async function publish() {
    if (!canEdit || !comment.trim() || busy) return;
    if (getConfiguredApiMode() === 'rest') {
      setNotice({ type: 'error', title: 'Capacidad pendiente', description: 'La publicación de comentarios independientes no cuenta aún con endpoint REST en el servidor.' });
      return;
    }
    setBusy(true);
    try {
      const current = await ventasApi.obtenerVentaPorId(id);
      const activity = { id: crypto.randomUUID(), type: 'Comentarios', author: 'Administrador', date: new Date().toISOString(), text: comment.trim() };
      const updated = await ventasApi.actualizarVenta(id, { actividad: [activity, ...(current.actividad || [])] });
      setVenta(updated); setComment(''); window.dispatchEvent(new Event('seguimiento-updated'));
    } catch { setNotice({ type: 'error', title: 'No se publicó el comentario', description: 'Tu texto se conserva. Vuelve a intentar.' }); }
    finally { setBusy(false); }
  }
  function openRelated(route, query) {
    if (dirty) { setNotice({type:'error',title:'Guarda o descarta los cambios antes de salir de la orden.'}); return; }
    navigate(routeTo(route, {}, query));
  }
  function pasteDigits(key, event, max) {
    event.preventDefault();
    const input = event.currentTarget;
    const raw = event.clipboardData.getData('text');
    const clean = key === 'telefonoPortar' ? normalizarTelefonoMovil(raw) : String(raw || '').replace(/\D/g, '').slice(0, max);
    if (!clean) return;
    const cur = String(input.value || '');
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? cur.length;
    const combined = (cur.slice(0, start) + clean + cur.slice(end)).replace(/\D/g, '').slice(0, max);
    change(key, combined);
    requestAnimationFrame(() => {
      if (document.activeElement === input) {
        const cursor = Math.min(start + clean.length, combined.length);
        input.setSelectionRange(cursor, cursor);
      }
    });
  }
  const field = (key, label, options, extra = {}) => {
    if (!canEdit) {
      const value=options?.find(option=>option.value===form[key])?.label ?? (extra.type==='date' ? tableDate(form[key]).label : key==='planId' ? venta.nombrePlan || '—' : form[key]);
      return <CrmReadOnlyField key={key} label={label} value={value} className={'venta-field '+(extra.span?'venta-field-wide':'')}/>;
    }
    const maxLen = DETAIL_FIELD_LIMITS[key];
    const numericKey = key === 'telefonoPortar' || key === 'clienteTelefono';
    const limitProps = {
      ...(maxLen ? { maxLength: maxLen } : {}),
      ...(numericKey ? { inputMode: 'numeric', onPaste: e => pasteDigits(key, e, maxLen) } : {}),
      ...(key === 'clienteCorreo' ? { inputMode: 'email' } : {}),
    };
    return <VentaField key={key} field={key} label={label} form={form} onChange={change} errors={errors} options={options} inputProps={{ ...limitProps, ...extra.inputProps }} iconPrefix={tab === 'Dirección' ? 'f248_2777' : tab === 'Cliente' ? 'f222_3856' : 'f247_2681'} {...extra} readOnly={busy || extra.readOnly}/>;
  };
  const fichaDifferences = venta ? diferenciasFichaCliente(venta) : [];
  const advisorShortLabel = venta?.asesorAlias;
  const activities = venta ? [...(venta.actividad || []),
    ...(venta.comentario ? [{ id: 'original-comment', type: 'Comentarios', author: venta.asesorNombre || 'Asesor', authorAlias: advisorShortLabel, text: venta.comentario, date: '', pendingDate: true }] : []),
    { id: 'created', type: 'Cambios', author: venta.asesorNombre || 'Asesor', authorAlias: advisorShortLabel, text: 'Creó la orden.', date: '', created: true }].filter(a => activityFilter === 'Todo' || a.type === activityFilter) : [];
  const detailTabs = migration.data ? ['Cliente', 'Venta'] : Object.keys(TAB_FIELDS);
  const header = <><header className="venta-detail-header"><div><div className="venta-detail-title"><h1>Orden {venta?.numeroOrden || id}</h1>{venta && <span className="venta-status-badge" style={{ backgroundColor: status.bg, color: status.text }}>{status.label}</span>}</div><p>Creada el {venta?.fechaCreacionDisplay || venta?.fechaCreacion || '—'}{creationTime ? ' - ' + creationTime : ''}</p></div><CrmButton className="crm-icon-button" aria-label="Cerrar detalle" disabled={busy} onClick={close}><FigmaIcon name="f222_3856_imgFrame" /></CrmButton></header>
    <nav className="venta-detail-tabs" aria-label="Datos de la orden">{detailTabs.map(t => <button type="button" key={t} aria-current={tab === t ? 'page' : undefined} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>{t}</button>)}</nav></>;
  return <><CrmDialog title={'Orden ' + (venta?.numeroOrden || id)} onClose={close} busy={busy} width={736} drawer header={header} className="detail-overlay" closeOnEscape={false} closeOnBackdrop={false}>
    <CrmLoadingTransition loading={loading || loadedId !== id} skeleton={<VentasSkeleton variant="detail" />} className="detail-loading-transition">{!venta ? <div className="venta-loading" role="alert">{loadError ? <><strong>{loadError.title}</strong> {loadError.description}</> : 'Orden no encontrada.'}{loadError?.retry && <CrmButton onClick={() => { setLoading(true); setReloadKey(key => key + 1); }}>Reintentar</CrmButton>}<CrmButton onClick={back}>Volver a ventas</CrmButton></div> : <>
      <div className="venta-detail-body"><section className={'venta-detail-card venta-details-' + tab.toLowerCase()}>
        {Object.keys(errors).length > 0 && <div className="venta-error-banner" role="alert"><strong>Revisa los datos marcados</strong><span>Corrige {Object.keys(errors).length} campos para guardar.</span></div>}
        {failed && <div className="venta-error-banner" role="alert"><strong>No se guardaron los cambios</strong><span>Tus datos siguen aquí. Vuelve a intentarlo.</span></div>}
        {catalogsError && <p className="venta-ficha-privada" role="note">{CATALOGOS_SOLO_LECTURA}</p>}
        {tab === 'Venta' && capture.data?.campos && <section className="venta-detail-section">
          <h3>Datos al registrar la orden</h3>
          <dl className="venta-readonly-list">{[
            ['correo', 'Correo del titular'], ['contacto', 'Número de contacto'],
            ['entrega', 'Dirección de entrega'], ['grabacion', 'Referencia de grabación'],
          ].filter(([key]) => capture.data.campos[key]).map(([key, label]) =>
            <div key={key} className="contents"><dt>{label}</dt><dd>{{
              REGISTRADO: 'Registrado', SIN_REGISTRAR: 'Sin registrar', NO_APLICA: 'No aplica',
            }[capture.data.campos[key]]}</dd></div>)}</dl>
        </section>}
        {tab === 'Cliente' && <><h2>{venta.contactoOrdenDisponible ? 'Contacto de esta orden' : 'Datos del Cliente'}</h2>{venta.contactoOrdenDisponible ? (notaOrigenContacto(venta.contactoOrigen) && <p className="venta-ficha-privada" role="note">{notaOrigenContacto(venta.contactoOrigen)}</p>) : venta.clienteFichaVisible === false && <p className="venta-ficha-privada" role="note">{DATOS_ESCRITOS_EN_ORDEN}</p>}
          {canEdit ? <><div className="venta-client-name">{field('clienteNombre', 'Nombre completo')}</div>
            <div className="venta-grid venta-client-grid">{field('clienteTipoDocumento', 'Tipo de documento', [option('DNI', 'DNI'), option('CE', 'Carné de Extranjería'), option('PASS', 'Pasaporte')], venta.contactoOrdenDisponible ? { readOnly: true, helperText: 'Inmutable en edición' } : undefined)}{field('clienteNumeroDocumento', 'Número de documento', undefined, { readOnly: true, helperText: 'Inmutable en edición' })}
              {field('clienteTelefono', 'Número de contacto', undefined, { span: true })}{field('clienteCorreo', 'Correo electrónico', undefined, { span: true, type: 'email' })}</div></> : <dl className="venta-readonly-list">
            <dt>Nombre completo</dt><dd className={form.clienteNombre ? 'venta-readonly-strong' : 'venta-readonly-empty'}>{form.clienteNombre || '—'}</dd>
            <dt>Documento</dt><dd className={form.clienteNumeroDocumento ? 'venta-readonly-num' : 'venta-readonly-empty'}>{form.clienteNumeroDocumento ? `${TIPO_DOCUMENTO_LABELS[form.clienteTipoDocumento] || form.clienteTipoDocumento || 'DNI'} · ${form.clienteNumeroDocumento}` : '—'}</dd>
            <dt>Número de contacto</dt><dd className={form.clienteTelefono ? 'venta-readonly-num' : 'venta-readonly-empty'}>{form.clienteTelefono || '—'}</dd>
            <dt>Correo electrónico</dt><dd className={form.clienteCorreo ? '' : 'venta-readonly-empty'}>{form.clienteCorreo || '—'}</dd>
          </dl>}
          {fichaDifferences.length > 0 && <section className="venta-detail-section" aria-label="Datos distintos en la ficha del cliente">
            <h3>Datos distintos en la ficha del cliente</h3>
            <div className="venta-grid venta-client-grid">{fichaDifferences.map(({field: key,label,value}) => <CrmReadOnlyField key={key} label={label} value={value} className="venta-field venta-field-wide"/>)}</div>
          </section>}
          {(venta.contactoOrdenDisponible ? venta.puedeVerCliente : hasCapability(user,'clientes:leer') && venta.clienteFichaVisible !== false) && <CrmButton className="venta-client-link" disabled={!venta.clienteId} title={!venta.clienteId?'Esta orden no tiene un cliente vinculado':undefined} onClick={() => openRelated('clients',{cliente:venta.clienteId})}>Ver Cliente</CrmButton>}</>}
        {tab === 'Venta' && <><h2>Datos de la Venta</h2>{canEdit && form.operacion !== 'MIGRACION' ? <div className="venta-grid">{field('operacion', 'Operación', OPERACIONES_VALIDAS.filter(v => v !== 'MIGRACION').map(v => option(v, v === 'LINEA_NUEVA' ? 'Línea nueva' : v.charAt(0) + v.slice(1).toLowerCase())))}
          {field('planId', 'Plan elegido', catalogs.planes.map(p => option(p.id, p.nombre)))}{field('modalidad', 'Modalidad', MODALIDADES_VALIDAS.map(v => option(v, v === 'CONTROL' ? 'Control' : v === 'POSTPAGO' ? 'Postpago' : 'Prepago')))}
          {field('operadorCedente', 'Operador origen', CEDENTES_VALIDOS.map(v => option(v, v.charAt(0) + v.slice(1).toLowerCase())))}{form.operacion === 'PORTABILIDAD' && field('telefonoPortar', 'Número a portar', undefined, { span: true })}</div> : <dl className="venta-readonly-list">
          <dt>Operación</dt><dd>{formatEnum(OPERACION_LABELS, form.operacion)}</dd>
          <dt>Plan elegido</dt><dd>{venta.nombrePlan || '—'}</dd>
          <dt>Modalidad</dt><dd>{formatEnum(MODALIDAD_LABELS, form.modalidad)}</dd>
          {form.operacion !== 'MIGRACION' && <><dt>Operador origen</dt><dd>{formatEnum({}, form.operadorCedente)}</dd></>}
          {form.operacion === 'PORTABILIDAD' && <><dt>Número a portar</dt><dd className="venta-readonly-num">{form.telefonoPortar || '—'}</dd></>}
          {venta.fechaActivacion && <><dt>Fecha de activación</dt><dd className="venta-readonly-num">{formatFecha(venta.fechaActivacion)}</dd></>}
        </dl>}
          {form.operacion === 'MIGRACION' && migration.isError && <p role="alert">{migration.error.message} <CrmButton onClick={() => migration.refetch()}>Reintentar</CrmButton></p>}
          {form.operacion === 'MIGRACION' && migration.data && <dl className="venta-readonly-list">
            <dt>Operador de la línea</dt><dd>{migration.data.operador}</dd>
            <dt>Línea existente</dt><dd>{migration.data.linea}</dd>
            <dt>Plan actual al solicitar el cambio</dt><dd>{migration.data.planActual}</dd>
            <dt>Modalidad de origen</dt><dd>{formatEnum(MODALIDAD_LABELS, migration.data.modalidadActual)}</dd>
            <dt>Fecha solicitada</dt><dd>{formatFecha(migration.data.fechaSolicitada)}</dd>
            <dt>Referencia de la grabación</dt><dd>{migration.data.referenciaGrabacion || '—'}</dd>
          </dl>}
          {canState && <div className="venta-detail-section"><div className="crm-field"><span>Estado de la orden</span><CrmDropdown id="detalle-estado-orden" label="Estado de la orden" value={venta.estadoVenta} disabled={busy || dirty || !canState} options={ESTADOS.map(item => ({ value: item.value, label: item.label }))} onValueChange={value => seleccionarEstado(value)} /></div>{['PENDIENTE','CANCELADO'].includes(venta.estadoVenta)&&<CrmButton disabled={busy || dirty || !canState} onClick={()=>setTransition(venta.estadoVenta)}>Editar motivo</CrmButton>}{dirty&&<p className="venta-detail-meta">Guarda o descarta la edición de datos antes de cambiar el estado.</p>}{venta.fechaActivacion&&<p className="venta-detail-meta">Fecha de activación: <strong>{formatFecha(venta.fechaActivacion)}</strong></p>}</div>}
          </>}
        {tab === 'Dirección' && <><h2>Dirección de entrega</h2>{canEdit ? <><div className="venta-detail-section"><h3>Ubicación</h3><div className="venta-grid venta-grid-three">{['departamento', 'provincia', 'distrito'].map(key => field(key, key.charAt(0).toUpperCase() + key.slice(1), opcionesUbigeo(catalogs.ubigeo, form, key), { readOnly: busy || (key === 'provincia' && !form.departamento) || (key === 'distrito' && !form.provincia) }))}</div></div>
          <div className="venta-detail-section"><h3>Dirección</h3>{field('direccionEntrega', 'Dirección de entrega')}{field('referenciaEntrega', 'Referencia')}</div>
          <div className="venta-detail-section venta-coordination"><h3><FigmaIcon name="f248_2777_imgCalendar" />Coordinación</h3><div className="venta-grid">{field('fechaEntrega', 'Fecha de entrega', undefined, { type: 'date' })}{field('franjaHoraria', 'Franja horaria', [option('', 'Seleccionar franja'), ...(form.franjaHoraria && !FRANJAS.includes(form.franjaHoraria) ? [option(form.franjaHoraria)] : []), ...FRANJAS.map(v => option(v))], { readOnly: busy || isRestMode, helperText: isRestMode ? 'Capacidad pendiente en servidor (solo lectura)' : undefined })}</div></div></> : <><dl className="venta-readonly-list">
          <dt>Ubicación</dt><dd>{[form.departamento, form.provincia, form.distrito].filter(Boolean).join(' · ') || '—'}</dd>
          <dt>Dirección de entrega</dt><dd>{form.direccionEntrega || '—'}</dd>
          <dt>Referencia</dt><dd className={form.referenciaEntrega ? '' : 'venta-readonly-empty'}>{form.referenciaEntrega || '—'}</dd>
        </dl>
          <div className="venta-detail-section venta-coordination"><h3><FigmaIcon name="f248_2777_imgCalendar" />Coordinación</h3><dl className="venta-readonly-list">
            <dt>Fecha de entrega</dt><dd className="venta-readonly-num">{formatFecha(form.fechaEntrega)}</dd>
            <dt>Franja horaria</dt><dd className={form.franjaHoraria ? '' : 'venta-readonly-empty'}>{form.franjaHoraria || '—'}</dd>
          </dl></div></>}</>}
        {tab === 'Cobranza' && <><h2>Cobranza y primer pago</h2><div className="venta-detail-section"><dl><dt>Estado del primer pago</dt><dd className="venta-status-badge">{venta.pagoConfirmadoManual || venta.pagoConfirmadoOperador ? 'Pago confirmado' : 'Sin confirmación'}</dd><dt>Fecha de primer pago</dt><dd>{venta.fechaPrimerPago || '—'}</dd><dt>Plan / Tarifa</dt><dd>{formatPlanTarifa(venta)}</dd><dt>Última actualización</dt><dd>{venta.fechaActualizacion ? dates(venta.fechaActualizacion) : '—'}</dd></dl>{field('observaciones', 'Observaciones', undefined, { type: 'textarea' })}</div>{hasCapability(user,'cobranzas:leer') && <div className="venta-detail-section"><h3>Acceso a ticket de cobranza</h3><CrmButton onClick={() => openRelated('collections',{venta:venta.id})}>Ver ticket en Cobranzas</CrmButton></div>}</>}
      </section>
      <aside className="venta-detail-card venta-activity"><h2>Actividad</h2>{canEdit && !isRestMode && <><CrmTextarea aria-label="Escribe una actualización" placeholder="Escribe una actualización..." maxLength={2000} value={comment} onChange={e => setComment(e.target.value)} disabled={busy||!canEdit} /><CrmButton primary className="venta-publish" disabled={!canEdit || !comment.trim() || busy} onClick={publish}>Publicar</CrmButton></>}
        <div className="venta-activity-tabs">{['Todo', 'Comentarios', 'Cambios'].map(t => <button type="button" key={t} className={activityFilter === t ? 'is-active' : ''} onClick={() => setActivityFilter(t)}>{t}</button>)}</div>
        <div className="venta-activity-events">{activities.map(a => <article key={a.id}><div><header><div className="venta-activity-author"><AdvisorIdentity name={a.author} advisor={a.author === venta.asesorNombre ? {id:venta.asesorId,nombre:a.author} : undefined} displayMode="avatar" nickname={a.authorAlias} showNickname live /></div><time>{a.created ? venta.fechaCreacionDisplay || venta.fechaCreacion : dates(a.date)}</time></header><p>{a.text}</p>{a.pendingDate && <small>Fecha original del comentario pendiente de revisar.</small>}</div></article>)}</div>
      </aside></div>
      <footer className="venta-drawer-footer">{canEdit ? <><span className={dirty ? 'venta-dirty' : ''} role="status">{busy ? 'Guardando cambios…' : Object.keys(errors).length ? 'Corrige ' + Object.keys(errors).length + ' campos para guardar' : dirty ? 'Cambios sin guardar' : 'Sin cambios pendientes'}</span><CrmButton disabled={busy} onClick={close}>Cancelar</CrmButton><CrmButton primary disabled={!canEdit || !dirty || busy} onClick={save}>{busy ? 'Guardando…' : failed ? 'Reintentar' : 'Guardar cambios'}</CrmButton></> : <><span>Solo lectura</span><CrmButton onClick={close}>Cerrar</CrmButton></>}</footer>
    </>}</CrmLoadingTransition>
  </CrmDialog>
  {transition && <VentaEstadoDialog key={id+'-'+transition} venta={venta} destino={transition} onClose={()=>setTransition(null)} onSave={guardarEstado} />}
  {confirm && <CrmDialog title="¿Descartar los cambios?" width={480} onClose={() => setConfirm(false)} closeIcon="f409_5664_imgFrame"><p>Los cambios que hiciste en esta orden no se guardarán.</p><div className="crm-dialog-actions"><CrmButton onClick={() => setConfirm(false)}>Seguir editando</CrmButton><CrmButton primary onClick={back}>Descartar</CrmButton></div></CrmDialog>}
  {conflict && <CrmDialog title="Conflicto de versión" width={500} onClose={() => setConflict(null)} closeIcon="f409_5664_imgFrame"><div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><p><strong>La orden fue modificada por otro usuario o proceso mientras editabas.</strong></p><p style={{ color: 'var(--crm-muted)', fontSize: 13 }}>Tus cambios en el formulario se conservan intactos. Puedes seguir revisando tu borrador o descartarlo para cargar la versión vigente del servidor.</p></div><div className="crm-dialog-actions"><CrmButton onClick={() => setConflict(null)}>Seguir revisando borrador</CrmButton><CrmButton primary disabled={busy} onClick={reloadFromServerAndDiscard}>Recargar del servidor</CrmButton></div></CrmDialog>}
  <SeguimientoNotice notice={notice} onClose={() => setNotice(null)} /></>;
}
