import { CrmFormIntro, CrmFormSectionHeading } from '../../../../../core/ui/forms/CrmFormLayout.jsx';
import { routeTo, workspaceLocation } from '../../../../../app/routes.js';
import { CrmTextarea } from '../../../../../core/ui/fields/CrmFields.jsx';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, CalendarDays, ClipboardList, ClipboardPaste, FilePlus2, Hash, IdCard, Layers3, Mail, MapPin, MessageSquare, Navigation, Phone, RadioTower, Save, Smartphone, Tag, UserRound, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
// OJT/Personal integrations are not part of the public showcase.
const usePersonalV2 = () => ({ data: null, isPending: false, error: null });
const getOjtSummary = async () => null, createOjtSale = async () => null;
const ojtSalePayload = sale => sale;
import { requestJson } from '../../../../../core/api/httpClient.js';
import { migrationConfigKey, readMigrationConfig, saleFieldSettings } from '../../../../../core/api/migrationConfig.js';
import { useAdminSession } from '../../../../../core/auth/adminSessionContext.js';
import { invalidateVentasCache, ventasApi } from '../../../../../core/api/ventasApi.js';
import { CrmButton } from '../../../../../core/ui/atoms/CrmButton.jsx';
import { CrmDialog } from '../../../../../core/ui/overlays/CrmDialog.jsx';
import { VentaField } from '../../components/VentaField.jsx';
import { option, opcionesUbigeo } from '../../../domain/ventaOptions.js';
import { SeguimientoNotice } from '../../components/SeguimientoNotice.jsx';
import { FRANJAS, PLANTILLA, completarPlantilla } from '../../../domain/ventaForm.js';
import { REGISTRO_CLIENTE_AYUDA, prepararRegistroVenta, nuevoRegistroVenta, validarRegistroVenta, planesCompatibles, limpiarPlanIncompatible, resumenErroresRegistro, REGISTRO_OPERADORES, REGISTRO_MODALIDADES } from './domain/registroVenta.js';
import { guardarRegistroVenta, errorGuardarRegistro } from './domain/guardarRegistroVenta.js';
import { responsableRegistro, registroConResponsable } from './domain/responsableRegistro.js';
import { useVentasCatalogs } from '../../../hooks/useVentasQueries.js';
import { VentasSkeleton } from '../../components/VentasSkeleton.jsx';
import { CrmLoadingTransition } from '../../../../../core/ui/CrmLoadingTransition.jsx';
import { CrmFormCompletion, CrmFormProgressNav } from '../../../../../core/ui/forms/CrmFormProgress.jsx';
import { useCrmFormNavigation } from '../../../../../core/ui/forms/useCrmFormNavigation.js';
import { registroProgress } from './domain/registroProgress.js';
import {REGISTRO_INPUT_LIMITS,REGISTRO_TEXT_LIMITS,normalizarEntradaRegistro,validarEntradaRegistro,pegarEntradaRegistro} from './domain/registroInputs.js';
import {useRegistroCoverage} from './useRegistroCoverage.js';
import { RECOJO_MANUAL, resolverRecojo } from './domain/registroCoverage.js';
import {RegistroVentaSurface} from './RegistroVentaSurface.jsx';
import './registration-drawer.css';

const fieldIcons = { asesorId: UserRound, numeroOrden: Hash, telefonoPortar: Smartphone, operadorCedente: RadioTower, modalidad: Layers3, planId: Tag, clienteTelefono: Phone, clienteNombre: UserRound, clienteNumeroDocumento: IdCard, clienteCorreo: Mail, fechaEntrega: CalendarDays, franjaHoraria: CalendarDays, departamento: MapPin, provincia: MapPin, distrito: MapPin, direccionEntrega: Navigation, referenciaEntrega: MapPin };
const baseOperations = [['PORTABILIDAD', 'Portabilidad', 'portabilidad'], ['LINEA_NUEVA', 'Línea nueva', 'lineaNueva']];
// Datos del titular: siempre los escribe quien registra. Sin búsqueda por DNI ni autocompletado
// del navegador, para no traer datos de otro cliente o de otra sesión (privacidad, 2026-11-09).
const CLIENTE_FIELDS = new Set(['clienteNombre', 'clienteNumeroDocumento', 'clienteTelefono', 'clienteCorreo']);

export function RegistrarVentaPage({ownOjtContext=null,ownOjtCatalogs=null,ownOjtPlansRefreshing=false,ownOjtPlansError,onRefreshOwnOjtPlans,onOwnBack,onOwnSaved,drawer=false,onRegistered}) {
  const navigate = useNavigate(),location=useLocation(),[params]=useSearchParams(),cache=useQueryClient();
  const { user } = useAdminSession();
  const responsable = responsableRegistro(user);
  const ojt=ownOjtContext?.participante.id||params.get('ojt'),ojtRequest=useRef(null);
  const migrationRequest = useRef(null);
  const migrationQuery = useQuery({
    queryKey: migrationConfigKey(user.id), enabled: !ojt,
    queryFn: ({ signal }) => readMigrationConfig(signal),
  });
  const migration = migrationQuery.data;
  const managedContext=usePersonalV2(['ojt-resumen',ojt],signal=>getOjtSummary(ojt,signal),!!ojt&&!ownOjtContext);
  const context=ownOjtContext?{data:ownOjtContext,isPending:false,error:null}:managedContext;
  const back=ojt?routeTo('staffOjt')+'?participacion='+encodeURIComponent(ojt)+(context.data?'&grupo='+context.data.grupo.id:''):routeTo('sales');
  const formRef = useRef(null);
  const operations = ojt ? baseOperations : [
    ...baseOperations.filter(([, , key]) => migration?.[key]?.habilitada),
    ...(migration?.habilitada ? [['MIGRACION', 'Migración']] : []),
  ];
  const [input, setForm] = useState(() => ({ ...nuevoRegistroVenta(), operacion: ojt ? 'PORTABILIDAD' : '' }));
  const draft = { ...input, operacion: input.operacion || operations[0]?.[0] || '' };
  const isMigration = draft.operacion === 'MIGRACION';
  const activeType = operations.find(([operation]) => operation === draft.operacion);
  const configBlocked = !ojt && (!migration || !activeType);
  const fields = saleFieldSettings(ojt ? null : migration, draft.operacion);
  const correoObligatorio = fields.correo === 'OBLIGATORIO';
  const contactoObligatorio = fields.contacto === 'OBLIGATORIO';
  const [pickupSelection, setPickupSelection] = useState('');
  const general=useVentasCatalogs({asesoresEnabled:!ojt&&responsable.seleccionable,enabled:!ownOjtContext,
    planesOptions:{refetchOnMount:'always',refetchOnWindowFocus:'always',refetchInterval:30_000}});
  const {asesores:generalAsesores,planes,ubigeo,catalogsLoading,catalogStatus,retryCatalog}=ownOjtContext?{asesores:[],planes:ownOjtCatalogs?.planes??[],ubigeo:ownOjtCatalogs?.ubigeo??[],catalogsLoading:!ownOjtCatalogs,catalogStatus:{planes:{error:ownOjtPlansError}},retryCatalog:onRefreshOwnOjtPlans}:general;
  const refreshingPlans=ownOjtContext?ownOjtPlansRefreshing:catalogStatus.planes?.refreshing;
  const refreshPlans=ownOjtContext?onRefreshOwnOjtPlans:()=>retryCatalog('planes');
  const planOptions=catalogStatus.planes?.error ? [] : planesCompatibles(planes,draft.operacion);
  const asesores=ojt?(context.data?[{id:ojt,nombre:context.data.participante.nombreCompleto,activo:true}]:[]):responsable.seleccionable?generalAsesores:responsable.asesor?[responsable.asesor]:[];
  const responsableError=!ojt&&responsable.error;
  const coverage=useRegistroCoverage(ubigeo);
  const pickup = resolverRecojo(coverage.locations, draft, pickupSelection);
  const registro = { ...draft, direccionEntrega: pickup.needsSelection ? '' : pickup.address || draft.direccionEntrega,
    ...(fields.correo === 'OCULTO' ? { clienteCorreo: '' } : {}),
    ...(fields.contacto === 'OCULTO' ? { clienteTelefono: '' } : {}),
    ...(fields.grabacion === 'OCULTO' ? { referenciaGrabacion: '' } : {}),
  };
  const form=ojt?{...registro,asesorId:ojt}:registroConResponsable(registro,responsable);
  const catalogLoading=(isMigration ? catalogStatus.planes?.loading || catalogStatus.asesores?.loading
    : catalogsLoading || coverage.loading) || !!ojt&&context.isPending || !ojt&&migrationQuery.isPending;
  const catalogs={asesores,planes,ubigeo:coverage.locations,migration,correoObligatorio,contactoObligatorio,
    grabacionObligatoria: fields.grabacion === 'OBLIGATORIO'};
  const catalogError=(isMigration ? !!(catalogStatus.planes?.error || catalogStatus.asesores?.error)
    : Object.values(catalogStatus).some(item=>item.error)||!!coverage.error)||!!ojt&&!!context.error;
  const ojtBlocked=!!ojt&&!!context.data&&!context.data.acciones.registrarVenta?.habilitada;
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [template, setTemplate] = useState(false);
  const [paste, setPaste] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [dirty, setDirty] = useState(false);
  const progress = registroProgress(form, catalogs, errors);
  const { activeId, navigateSection } = useCrmFormNavigation({ formRef, sectionIds: progress.sections.map(section => section.id), ready: !drawer && !catalogLoading });
  function change(key, value) {
    // Preserve the caret and text composition while editing the name.
    if (key !== 'clienteNombre') value=normalizarEntradaRegistro(key === 'linea' ? 'telefonoPortar' : key,value);
    setDirty(true);
    setForm(prev => { const next = { ...prev, operacion: draft.operacion, [key]: value, ...(key === 'departamento' ? { provincia: '', distrito: '' } : {}), ...(key === 'provincia' ? { distrito: '' } : {}) }; return key === 'operacion' ? limpiarPlanIncompatible(next, catalogs.planes) : next; });
    setErrors(prev => {
      const next = { ...prev };
      delete next[key];
      if (key === 'operacion') {
        for (const field of ['telefonoPortar', 'operadorCedente', 'planId', 'clienteCorreo', 'clienteTelefono', 'referenciaGrabacion']) delete next[field];
      }
      return next;
    });
    if (['departamento', 'provincia', 'distrito'].includes(key)) changePickup('');
  }
  function changePickup(value) {
    setPickupSelection(value);
    setDirty(true);
    setErrors(previous => {
      const next = { ...previous };
      delete next.puntoRecojo;
      delete next.direccionEntrega;
      return next;
    });
  }
  function focusFirst(next = errors) {
    const field = [...(formRef.current?.querySelectorAll('[name]') || [])].find(element => Object.hasOwn(next, element.getAttribute('name')) && element.type !== 'hidden' && !element.disabled);
    field?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); field?.focus();
  }
  const goBack=()=>ownOjtContext?onOwnBack():drawer&&workspaceLocation(location)!==location?navigate(-1):navigate(back,{replace:drawer});
  const close = () => {if(busy||template||confirm)return;if(dirty)setConfirm(true);else goBack();};
  async function submit(event) {
    event.preventDefault();
    if (busy || catalogError || catalogLoading || configBlocked || ojtBlocked || responsableError) return;
    const registro = prepararRegistroVenta(form);
    const next = validarRegistroVenta(registro, catalogs);
    if (!isMigration && pickup.needsSelection) {
      delete next.direccionEntrega;
      next.puntoRecojo = 'Selecciona el punto de recojo.';
    }
    // Un Guardar inválido nunca queda mudo: errores en línea + aviso con los campos pendientes.
    if (Object.keys(next).length) { setErrors(next); setNotice(resumenErroresRegistro(next)); focusFirst(next); return; }
    setNotice(null);
    setBusy(true);
    try {
      let api=ventasApi;
      if(ojt){
        const content=JSON.stringify(registro);
        if(ojtRequest.current?.content!==content)ojtRequest.current={content,key:crypto.randomUUID()};
        api={crearVenta:sale=>ownOjtContext?requestJson('/api/v1/ojt/ventas',{method:'POST',body:{participacionId:ojt,venta:ojtSalePayload(sale,ojtRequest.current.key)}}):createOjtSale(ojt,ojtSalePayload(sale,ojtRequest.current.key))};
      }
      if (isMigration) {
        const body = {
          numeroOrden: registro.numeroOrden, asesorId: registro.asesorId, planId: registro.planId,
          tipoOperacion: 'MIGRACION', modalidad: 'POSTPAGO', observaciones: registro.observaciones,
          cliente: { tipoDocumento: 'DNI', numeroDocumento: registro.clienteNumeroDocumento,
            nombreCompleto: registro.clienteNombre, correo: registro.clienteCorreo, telefonoPrincipal: registro.clienteTelefono || null },
          migracion: { linea: registro.linea, planActual: registro.planActual, modalidadActual: registro.modalidadActual,
            referenciaGrabacion: registro.referenciaGrabacion, fechaSolicitada: registro.fechaSolicitada || null,
            versionConfiguracion: migration.version },
        };
        const content = JSON.stringify(body);
        if (migrationRequest.current?.content !== content) migrationRequest.current = { content, key: crypto.randomUUID() };
        await requestJson('/api/v1/ventas', { method: 'POST', body: { ...body, idempotencyKey: migrationRequest.current.key } });
        await invalidateVentasCache();
      } else await guardarRegistroVenta(registro, catalogs, api);
      if(ojt)await cache.invalidateQueries({predicate:query=>query.queryKey[1]==='personal'&&String(query.queryKey[2]).startsWith('ojt-')});
      if(ownOjtContext)await onOwnSaved();else if(drawer){onRegistered?.();goBack();}else navigate(back, { state: { message: 'Venta registrada correctamente' } });
    } catch (error) {
      if (!ojt && (error.status === 400 || error.status === 409)) void migrationQuery.refetch();
      const failure = errorGuardarRegistro(error);
      if (failure.fields.planId) {
        setForm(previous => ({ ...previous, planId: '' }));
        void refreshPlans?.();
      }
      setNotice(failure.notice);
      if (Object.keys(failure.fields).length) { setErrors(failure.fields); focusFirst(failure.fields); }
    }
    finally { setBusy(false); }
  }
  function pasteInput(key,event){
    if(busy)return;
    event.preventDefault();
    const input=event.currentTarget,result=pegarEntradaRegistro(key,input.value,event.clipboardData.getData('text'),input.selectionStart??0,input.selectionEnd??input.value.length);
    change(key,result.value);
    requestAnimationFrame(()=>{if(document.activeElement===input)input.setSelectionRange(result.cursor,result.cursor);});
  }
  function validateInput(key,value){
    const error=validarEntradaRegistro(key,value);
    setErrors(previous=>{const next={...previous};if(error)next[key]=error;else delete next[key];return next;});
  }
  const field = (key, label, options, extra = {}) => {
    const Icon = fieldIcons[key];
    return <VentaField key={key} field={key} label={label} labelIcon={Icon && <Icon size={15} />} form={form} onChange={change} errors={errors} required options={options} readOnly={busy} inputProps={{...(REGISTRO_INPUT_LIMITS[key]?{inputMode:'numeric',maxLength:REGISTRO_INPUT_LIMITS[key],onPaste:event=>pasteInput(key,event),onBlur:event=>validateInput(key,event.target.value)}:key==='clienteCorreo'?{inputMode:'email',maxLength:254,onBlur:event=>validateInput(key,event.target.value)}:REGISTRO_TEXT_LIMITS[key]?{maxLength:REGISTRO_TEXT_LIMITS[key]}:{}),...(CLIENTE_FIELDS.has(key)?{autoComplete:'off'}:{})}} {...extra} />;
  };
  const customerNameInput = {
    autoComplete: 'off',
    autoCapitalize: 'characters',
    className: 'uppercase',
    maxLength: REGISTRO_TEXT_LIMITS.clienteNombre,
    onBlur: ({ target }) => {
      const name = normalizarEntradaRegistro('clienteNombre', target.value);
      if (name !== target.value) change('clienteNombre', name);
    },
  };
  const heading = (title, description, Icon) => <CrmFormSectionHeading title={title} description={description} iconSurface icon={Icon && <Icon size={20} aria-hidden="true" />} />;
  function applyTemplate() {
    const result = completarPlantilla(paste, form, catalogs.planes, catalogs.ubigeo, normalizarEntradaRegistro);
    if (fields.correo === 'OCULTO') delete result.values.clienteCorreo;
    if (fields.contacto === 'OCULTO') delete result.values.clienteTelefono;
    for (const [key, allowed] of [['operadorCedente', REGISTRO_OPERADORES], ['modalidad', REGISTRO_MODALIDADES]]) {
      if (result.values[key] && !allowed.includes(result.values[key])) { delete result.values[key]; result.rejected.push(key); }
    }
    setForm(prev => ({ ...prev, operacion: draft.operacion, ...result.values })); setDirty(true);
    if (['departamento', 'provincia', 'distrito'].some(key => Object.hasOwn(result.values, key) && result.values[key] !== draft[key])) setPickupSelection('');
    setErrors({}); setTemplate(false);
    setNotice({ type: result.rejected.length ? 'error' : 'success', title: result.rejected.length ? 'Plantilla completada parcialmente' : 'Datos válidos completados',
      description: result.rejected.length ? 'Revisa los datos que no coincidieron. El texto pegado se conserva en Plantilla.' : 'Revisa los datos antes de guardar la venta.' });
  }
  const templateAction=<CrmButton disabled={busy||catalogLoading} onClick={()=>setTemplate(true)}><ClipboardPaste size={16} aria-hidden="true"/>Plantilla</CrmButton>;
  return <RegistroVentaSurface drawer={drawer} busy={busy} nestedOpen={template||confirm} onClose={close} className="registrar-venta-page crm-form-guided" breadcrumb={ojt?'Personal / OJT / Registrar venta':'Ventas / Seguimiento / Registrar venta'} backLabel={ojt?'Volver a OJT':'Volver a ventas'} backIcon={<ArrowLeft size={16} aria-hidden="true" />}>
    <div className="crm-guided-form-layout">
    {!drawer&&<CrmFormProgressNav sections={progress.sections} activeId={activeId} onNavigate={navigateSection} disabled={catalogLoading} />}
    <form ref={formRef} className="crm-form-body crm-form-comfortable" onSubmit={submit} noValidate aria-busy={busy || catalogLoading}>
      <CrmFormIntro showHeading={!drawer} title="Registrar venta" description={isMigration ? 'Registra el cambio de plan de una línea existente.' : 'Registra la orden, identifica al cliente y coordina la entrega.'} icon={<FilePlus2 size={20} aria-hidden="true" />} action={!configBlocked && !isMigration && templateAction}>
        {operations.length > 0 && <div className="registrar-operation" role="tablist" aria-label="Tipo de venta">{operations.map(([id, label], index) => <CrmButton role="tab" aria-selected={form.operacion === id} tabIndex={form.operacion === id || !activeType && index === 0 ? 0 : -1} className={form.operacion === id ? 'is-active' : ''} key={id} disabled={busy} onClick={() => change('operacion', id)} onKeyDown={event => {
          const next = { ArrowRight: (index + 1) % operations.length, ArrowLeft: (index + operations.length - 1) % operations.length, Home: 0, End: operations.length - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault(); change('operacion', operations[next][0]); event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[next]?.focus();
        }}>{id === 'PORTABILIDAD' ? <ArrowLeftRight size={16} aria-hidden="true" /> : <Smartphone size={16} aria-hidden="true" />}{label}</CrmButton>)}</div>}
      </CrmFormIntro>
      <CrmLoadingTransition loading={catalogLoading} skeleton={<VentasSkeleton variant="registration" />} className="registrar-loading-transition">
      {configBlocked ? <div className="venta-error-banner" role="status">
        {migrationQuery.isError && !migration ? <>No pudimos consultar los tipos de venta. <CrmButton onClick={() => migrationQuery.refetch()}>Reintentar</CrmButton></>
          : operations.length ? 'El tipo de venta seleccionado se deshabilitó. Selecciona otro para continuar.'
          : 'La administración debe habilitar un tipo de venta para registrar órdenes.'}
      </div> : <>
      {catalogError && <div className="venta-error-banner" role="alert">{coverage.error||'No pudimos cargar los catálogos.'} <CrmButton onClick={()=>{Object.keys(catalogStatus).filter(key=>catalogStatus[key].error).forEach(retryCatalog);if(coverage.error)coverage.retry();if(ojt&&context.error)context.refetch();}}>Reintentar</CrmButton></div>}
      {ojtBlocked&&<p role="status">{context.data.acciones.registrarVenta?.motivo||'Esta participación no admite ventas en este momento.'}</p>}
      {responsableError&&<p className="venta-error-banner" role="alert">{responsableError}</p>}
      <section id="registro-orden" data-form-section="registro-orden" tabIndex={-1} aria-label="Datos de orden y plan" className="crm-form-section crm-form-step-section">
        {heading('Datos de orden y plan', 'Información comercial de la orden.', ClipboardList)}
        <div className="crm-form-grid">{ojt?<div className="venta-field-wide"><strong>Participante OJT</strong><p>{context.data?.participante.nombreCompleto||'Cargando participante…'}</p><span>La venta se vinculará a esta participación.</span></div>:responsable.seleccionable?field('asesorId', 'Asesor responsable', [option('', 'Seleccionar asesor'), ...catalogs.asesores.filter(a => a.activo !== false).map(a => option(a.id, a.nombre))], { span: true }):null}{field('numeroOrden', 'N° de orden', undefined, { placeholder: 'Hasta 12 números' })}{form.operacion === 'PORTABILIDAD' && field('telefonoPortar', 'N° a portar', undefined, { placeholder: 'Número de 9 dígitos' })}
          {form.operacion === 'PORTABILIDAD' && field('operadorCedente', 'Operador origen', [option('', 'Seleccionar operador'), ...REGISTRO_OPERADORES.map(v => option(v, v.charAt(0) + v.slice(1).toLowerCase()))])}
          {isMigration ? <>
            <div className="crm-field"><span>Operador de la línea</span><strong>{migration?.operador}</strong></div>
            {field('linea', 'Línea existente', undefined, { inputProps: { inputMode: 'numeric', maxLength: 9 } })}
            {field('modalidadActual', 'Modalidad actual', [option('', 'Seleccionar modalidad'),
              ...(migration?.prepagoPostpago ? [option('PREPAGO', 'Prepago')] : []),
              ...(migration?.postpagoPostpago ? [option('POSTPAGO', 'Postpago')] : [])])}
            {field('planActual', 'Plan actual', undefined, { inputProps: { maxLength: 160 } })}
            {field('fechaSolicitada', 'Fecha solicitada de cambio', undefined, { type: 'date', required: false })}
            {fields.grabacion !== 'OCULTO' && field('referenciaGrabacion', 'Referencia de la grabación', undefined, { required: catalogs.grabacionObligatoria, inputProps: { maxLength: 500 } })}
          </> : field('modalidad', 'Modalidad', [option('', 'Seleccionar modalidad'), ...REGISTRO_MODALIDADES.map(v => option(v, v.charAt(0) + v.slice(1).toLowerCase()))])}
          {field('planId', isMigration ? 'Plan destino (Postpago)' : 'Plan elegido', [option('', 'Seleccionar plan'), ...planOptions.map(p => option(p.id, p.nombre))], {onOptionsOpen:refreshPlans,optionsLoading:refreshingPlans})}
          {fields.contacto !== 'OCULTO' && field('clienteTelefono', 'N° de contacto', undefined, { placeholder: 'Número de 9 dígitos', required: contactoObligatorio })}
        </div>
      </section>
      <section id="registro-cliente" data-form-section="registro-cliente" tabIndex={-1} aria-label="Cliente y contacto" className="crm-form-section crm-form-step-section">{heading('Cliente y contacto', REGISTRO_CLIENTE_AYUDA, UserRound)}
        <div className="crm-form-grid">{field('clienteNombre', 'Nombre completo', undefined, { span: true, inputProps: customerNameInput })}
          {field('clienteNumeroDocumento', 'DNI', undefined, { placeholder: 'Número de 8 dígitos' })}
          {fields.correo !== 'OCULTO' && field('clienteCorreo', 'Correo electrónico', undefined, { type: 'email', required: correoObligatorio })}</div>
      </section>
      {!isMigration && <section id="registro-entrega" data-form-section="registro-entrega" tabIndex={-1} aria-label="Ubicación y logística" className="crm-form-section crm-form-step-section">{heading('Ubicación y logística', 'Solo ubicaciones con delivery o punto de recojo confirmado.', MapPin)}
        <div className="crm-form-grid">{field('fechaEntrega', 'Fecha de entrega', undefined, { type: 'date' })}{field('franjaHoraria', 'Franja horaria', [option('', 'Seleccionar franja'), ...FRANJAS.map(v => option(v))])}
          <div className="crm-form-grid crm-form-grid-three venta-field-wide">{['departamento', 'provincia', 'distrito'].map(key => field(key, key.charAt(0).toUpperCase() + key.slice(1), opcionesUbigeo(catalogs.ubigeo, form, key), { searchable: true, readOnly: busy || (key === 'provincia' && !form.departamento) || (key === 'distrito' && !form.provincia) }))}</div>
          {pickup.showPicker && <VentaField field="puntoRecojo" label={pickup.pickupOnly ? 'Punto de recojo' : 'Forma de entrega'} labelIcon={<MapPin size={15} />} form={{ puntoRecojo: pickup.selection }} errors={errors} required={pickup.pickupOnly} readOnly={busy} span
            options={[option('', pickup.pickupOnly ? 'Seleccionar punto' : 'Delivery a domicilio'), ...pickup.addresses.map(address => option(address)), ...(pickup.manual ? [option(RECOJO_MANUAL, 'Recojo con dirección por confirmar')] : [])]}
            onChange={(_, value) => changePickup(value)} />}
          {!pickup.needsSelection && field('direccionEntrega', pickup.isPickup ? 'Dirección de recojo' : 'Dirección', undefined, { span: true, readOnly: busy || Boolean(pickup.address) })}
          {field('referenciaEntrega', 'Referencia', undefined, { span: true, required: false })}</div>
      </section>}
      <section id="registro-notas" data-form-section="registro-notas" tabIndex={-1} aria-label="Observaciones" className="crm-form-section crm-form-step-section">{heading('Observaciones', 'Opcional. Agrega información útil para el equipo.', MessageSquare)}<VentaField field="observaciones" label="Nota interna" labelIcon={<MessageSquare size={15} />} form={form} onChange={change} type="textarea" inputProps={{ maxLength: REGISTRO_TEXT_LIMITS.observaciones }} placeholder="Agrega una nota interna para el registro manual..." readOnly={busy} /></section>
      </>}
      </CrmLoadingTransition>
      <footer className={'crm-form-footer ' + (Object.keys(errors).length ? 'has-errors' : '')}>
        <div className="crm-form-footer-status">{!configBlocked && <CrmFormCompletion {...progress} loading={catalogLoading} />}
        {Object.keys(errors).length > 0 && <div className="crm-form-validation"><CrmButton onClick={() => focusFirst()}>Ir al primer campo por corregir</CrmButton></div>}
        </div><div className="crm-form-footer-actions"><CrmButton disabled={busy} onClick={close}><X size={16} aria-hidden="true" />Cancelar</CrmButton><CrmButton primary type="submit" disabled={busy || catalogError || catalogLoading || configBlocked || ojtBlocked || !!responsableError}><Save size={16} aria-hidden="true" />{busy ? 'Guardando…' : 'Guardar venta'}</CrmButton></div>
      </footer>
    </form>
    </div>
    <AnimatePresence>{template && <CrmDialog key="template" title="Plantilla de venta" drawer width={480} closeIcon="f271_2255_imgFrame" onClose={() => setTemplate(false)} className="template-overlay">
      <p className="template-description">Copia la plantilla, completa los datos y pégalos para llenar el formulario.</p>
      <div className="template-body"><div className="template-heading"><h3>Copia la plantilla</h3><CrmButton onClick={async () => { try { await navigator.clipboard.writeText(PLANTILLA); setNotice({ type: 'success', title: 'Plantilla copiada', description: 'Completa los datos y pégalos en el cuadro.' }); } catch { setNotice({ type: 'error', title: 'No se pudo copiar', description: 'Puedes seleccionar y copiar el texto de la plantilla.' }); } }}>Copiar plantilla</CrmButton></div>
        <pre tabIndex={0}>{PLANTILLA}</pre><label className="venta-field"><span>Pega los datos completados</span><CrmTextarea aria-label="Pega los datos completados" value={paste} onChange={e => setPaste(e.target.value)} placeholder="Pega aquí la plantilla completada..." /></label>
        <div className="template-info">Se completan únicamente los datos válidos. Planes, ubicación y franjas se verifican contra sus opciones. Los datos que no coincidan quedan pendientes; el texto pegado se conserva.</div>
      </div><footer className="venta-drawer-footer"><CrmButton onClick={() => setTemplate(false)}>Cancelar</CrmButton><CrmButton primary disabled={!paste.trim()} onClick={applyTemplate}>Completar formulario</CrmButton></footer>
    </CrmDialog>}
    {confirm && <CrmDialog key="confirm" title="¿Descartar los cambios?" width={432} className="registration-confirm-overlay" onClose={() => setConfirm(false)} closeIcon="f409_5664_imgFrame"><p>Los cambios que hiciste en esta venta no se guardarán.</p><div className="crm-dialog-actions"><CrmButton onClick={() => setConfirm(false)}>Seguir editando</CrmButton><CrmButton primary onClick={goBack}>Descartar</CrmButton></div></CrmDialog>}</AnimatePresence>
    <SeguimientoNotice notice={notice} onClose={() => setNotice(null)} />
  </RegistroVentaSurface>;
}
