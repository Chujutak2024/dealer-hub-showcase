import { tableDate, localRegistrationTime } from './tablePresentation.js';
import { ESTADOS, estadoId } from './seguimientoModel.js';
import { clienteDeOrden } from '../../../shared/utils/clienteOrden.js';

const ESTADO_LABELS = Object.fromEntries(ESTADOS.map(e => [e.id, e.label]));
const EVENTO_LABELS = Object.freeze({
  CAMBIO_ESTADO: 'Cambio de estado',
  OBSERVACION: 'Observación registrada',
  CREACION: 'Orden creada',
  EDICION: 'Datos actualizados',
  EDICION_DATOS: 'Datos actualizados',
  ACTUALIZACION: 'Orden actualizada',
  REASIGNACION: 'Orden reasignada',
  IMPORTACION: 'Registro importado',
});

function etiquetaEstadoHistorial(raw) {
  const id = estadoId(raw);
  return id ? ESTADO_LABELS[id] : null;
}

function descripcionEventoHistorial(h) {
  const tipo = textOrEmpty(h.tipoEvento).toUpperCase();
  if (tipo === 'CAMBIO_ESTADO') {
    const anterior = etiquetaEstadoHistorial(h.estadoAnterior);
    const nuevo = etiquetaEstadoHistorial(h.estadoNuevo);
    if (anterior && nuevo && anterior !== nuevo) return `Estado: ${anterior} → ${nuevo}`;
    if (nuevo) return `Cambio de estado a ${nuevo}`;
    return EVENTO_LABELS.CAMBIO_ESTADO;
  }
  return EVENTO_LABELS[tipo] || 'Actualización de la orden';
}

export function parseInstantToLima(instant) {
  if (!instant) return { fechaCreacion: '', horaCreacion: '' };
  try {
    const d = new Date(instant);
    if (Number.isNaN(d.getTime())) return { fechaCreacion: '', horaCreacion: '' };
    return localRegistrationTime(d);
  } catch {
    return { fechaCreacion: '', horaCreacion: '' };
  }
}

const textOrEmpty = value => (value === null || value === undefined ? '' : String(value).trim());
/** Normaliza `contactoOrden` del backend; null si el backend aún no lo envía. */
export function contactoDeOrden(contacto) {
  if (!contacto || typeof contacto !== 'object') return null;
  return {
    nombreCompleto: textOrEmpty(contacto.nombreCompleto),
    telefono: textOrEmpty(contacto.telefono),
    correo: textOrEmpty(contacto.correo),
    tipoDocumento: textOrEmpty(contacto.tipoDocumento),
    numeroDocumento: textOrEmpty(contacto.numeroDocumento),
    origen: textOrEmpty(contacto.origen) || 'SIN_DATO',
  };
}

function etiquetaCortaActor(h) {
  const alias = textOrEmpty(h.actorAlias);
  if (alias) return alias;
  const nombre = textOrEmpty(h.actorNombre);
  if (nombre) return nombre.split(/\s+/)[0];
  const actor = textOrEmpty(h.actor);
  if (!actor) return 'Sistema';
  if (actor.includes('@')) return actor.split('@')[0];
  return actor;
}

export function mapHistorialToActividad(h) {
  const author = textOrEmpty(h.actorNombre) || textOrEmpty(h.actor) || 'Sistema';
  return {
    id: h.id || crypto.randomUUID(),
    type: h.tipoEvento === 'CAMBIO_ESTADO' ? 'Estados' : h.tipoEvento === 'OBSERVACION' ? 'Comentarios' : 'Cambios',
    author,
    authorAlias: etiquetaCortaActor(h),
    date: h.createdAt || '',
    text: h.comentario || h.motivo || descripcionEventoHistorial(h),
    estadoAnterior: h.estadoAnterior,
    estadoNuevo: h.estadoNuevo,
  };
}

export function mapVentaDtoToPresentation(dto) {
  if (!dto) return null;

  const rawInstant = dto.fechaVenta || dto.createdAt;
  const limaTime = parseInstantToLima(rawInstant);
  const fechaCreacionDisplay = limaTime.fechaCreacion ? tableDate(limaTime.fechaCreacion).label : '—';

  // Ficha ajena (fichaVisible=false): solo lo escrito en la orden, sin completar desde otras fuentes.
  const cliente = clienteDeOrden(dto.cliente);
  // Contacto por orden (X-1, opción A): si el backend envía `contactoOrden`, el contacto de la
  // orden sale solo de ahí (un null queda vacío, nunca se completa desde la ficha) y «Ver Cliente»
  // depende de `puedeVerCliente`. Sin `contactoOrden` (backend anterior) se mantiene el mapeo previo.
  const contacto = contactoDeOrden(dto.contactoOrden);
  const clienteDoc = contacto ? contacto.numeroDocumento || cliente.numeroDocumento || dto.dniReporteExterno || '' : cliente.numeroDocumento || dto.dniReporteExterno || '';
  const clienteNombre = contacto ? contacto.nombreCompleto : cliente.nombreCompleto || (cliente.fichaVisible ? dto.clienteNombreExternoRaw : '') || '';
  const clienteTelefono = contacto ? contacto.telefono : cliente.telefonoPrincipal || (cliente.fichaVisible ? dto.telefonoContactoEntrega : '') || '';
  const clienteCorreo = contacto ? contacto.correo : cliente.correo || '';
  const clienteTipoDoc = (contacto?.tipoDocumento || cliente.tipoDocumento) || 'DNI';
  const puedeVerCliente = typeof dto.puedeVerCliente === 'boolean' ? dto.puedeVerCliente : cliente.fichaVisible !== false;

  const asesorId = dto.asesor?.id || (dto.asesorId ? String(dto.asesorId) : null);
  const asesorNombre = dto.asesor?.nombreCompleto || dto.asesorExternoRaw || '';
  const asesorAlias = dto.asesor?.alias || '';
  const asesorEquipo = dto.asesor?.equipo || '';

  const planId = dto.plan?.id || (dto.planId ? String(dto.planId) : null);
  const nombrePlan = dto.planNombreSnapshot || dto.plan?.nombre || dto.planExternoRaw || '';
  const precioPlan = dto.precioPlanSnapshot != null
    ? Number(dto.precioPlanSnapshot)
    : (dto.plan?.precioActualCatalogo != null ? Number(dto.plan?.precioActualCatalogo) : null);

  const historial = Array.isArray(dto.historial) ? dto.historial : [];
  const actividad = historial.map(mapHistorialToActividad);

  return {
    id: String(dto.id),
    numeroOrden: String(dto.numeroOrden || ''),
    numeroOrdenDisplay: String(dto.numeroOrden || ''),
    version: (dto.version !== null && dto.version !== undefined && Number.isInteger(Number(dto.version)))
      ? Number(dto.version)
      : null,

    // Fechas en Lima
    fechaCreacion: limaTime.fechaCreacion,
    fechaCreacionOperador: dto.fechaCreacionOperador || null,
    fechaActivacion: dto.fechaActivacion || null,
    lineaMigrada: dto.migracionResumen?.linea || '',
    planAnterior: dto.migracionResumen?.planActual || '',
    horaCreacion: limaTime.horaCreacion,
    fechaCreacionDisplay,
    fechaProgramada: dto.fechaProgramada || '',
    fechaEntrega: dto.fechaEntrega || '',

    // Cliente
    clienteId: cliente.id,
    clienteFichaVisible: cliente.fichaVisible,
    contactoOrdenDisponible: Boolean(contacto),
    contactoOrigen: contacto?.origen || null,
    puedeVerCliente: Boolean(puedeVerCliente && cliente.id),
    // Ficha del cliente, aparte y en solo lectura (solo si el backend autoriza verla).
    fichaCliente: contacto && puedeVerCliente && cliente.id ? { nombreCompleto: cliente.nombreCompleto, telefono: cliente.telefonoPrincipal, correo: cliente.correo } : null,
    clienteNumeroDocumento: String(clienteDoc),
    clienteNombre: String(clienteNombre),
    clienteTipoDocumento: String(clienteTipoDoc),
    clienteTelefono: String(clienteTelefono),
    clienteCorreo: String(clienteCorreo),

    // Asesor
    asesorId,
    asesorNombre: String(asesorNombre),
    asesorAlias: String(asesorAlias),
    asesorEquipo: String(asesorEquipo),
    asesorEquipoId: dto.asesor?.equipoId ? String(dto.asesor.equipoId) : null,

    // Plan
    planId,
    nombrePlan: String(nombrePlan),
    precioPlan,

    // Datos comerciales
    modalidad: dto.modalidad || '',
    tipoOperacion: dto.tipoOperacion || '',
    operadorCedente: dto.operadorCedente || '',
    telefonoPortar: String(dto.telefonoPortar || dto.isdnReporteExterno || ''),
    telefonoContactoEntrega: String(dto.telefonoContactoEntrega || ''),

    // Ubicación
    departamento: dto.departamento || '',
    provincia: dto.provincia || '',
    distrito: dto.distrito || '',
    direccionEntrega: dto.direccionEntrega || '',
    referenciaEntrega: dto.referenciaEntrega || '',

    // Estados y seguimiento
    estadoVenta: dto.estadoVenta || 'PENDIENTE',
    completitudRegistro: dto.completitudRegistro || 'COMPLETO',
    requiereRevisionGeografica: Boolean(dto.requiereRevisionGeografica),
    pagoConfirmadoOperador: Boolean(dto.pagoConfirmadoOperador),
    pagoConfirmadoManual: Boolean(dto.pagoConfirmadoManual),
    pagoHistoricoRegistrado: Boolean(dto.pagoHistoricoRegistrado),
    estadoCobranzaPrimerPago: dto.estadoCobranzaPrimerPago || 'PENDIENTE',
    fechaPrimerPago: dto.fechaPrimerPago || null,

    // Comentarios y observaciones (separados conceptualmente)
    observaciones: dto.observaciones || '',
    comentario: dto.observaciones || '', // Para compatibilidad con columna de tabla

    // Historial y actividad
    historial,
    actividad,

    // Metadatos
    cierreComprobado: Boolean(dto.cierreComprobado),
    tieneProcesoPendiente: Boolean(dto.tieneProcesoPendiente),
    motivoProcesoPendiente: dto.motivoProcesoPendiente || '',
    motivoCancelacion: dto.motivoCancelacion || '',
    createdAt: dto.createdAt || null,
    updatedAt: dto.updatedAt || null,
    archivada: false,
  };
}

const DEFAULT_MODALIDADES = ['POSTPAGO', 'PREPAGO', 'CONTROL'];
const DEFAULT_TIPOS_OPERACION = ['PORTABILIDAD', 'LINEA_NUEVA'];
const DEFAULT_OPERADORES = ['NOVA', 'ANDINA', 'PACIFICA', 'ORBITA', 'OTRO'];
const DEFAULT_ESTADOS = ESTADOS.map(state => state.value);

export function mapCatalogosMovilesToUI(raw) {
  if (!raw) {
    return {
      planes: [],
      ubigeo: [],
      modalidades: DEFAULT_MODALIDADES,
      tiposOperacion: DEFAULT_TIPOS_OPERACION,
      operadoresCedentes: DEFAULT_OPERADORES,
      estadosVenta: DEFAULT_ESTADOS,
    };
  }
  return {
    planes: Array.isArray(raw.planes) ? raw.planes.map(p => ({
      id: String(p.id),
      nombre: p.nombre,
      codigo: p.codigo,
      modalidad: p.modalidad || 'POSTPAGO',
      precioMensual: Number(p.precioMensual ?? p.precioActualCatalogo ?? 0),
    })) : [],
    ubigeo: Array.isArray(raw.ubigeo) ? raw.ubigeo : [],
    modalidades: Array.isArray(raw.modalidades) && raw.modalidades.length ? raw.modalidades : DEFAULT_MODALIDADES,
    tiposOperacion: Array.isArray(raw.tiposOperacion) && raw.tiposOperacion.length ? raw.tiposOperacion : DEFAULT_TIPOS_OPERACION,
    operadoresCedentes: Array.isArray(raw.operadoresCedentes) && raw.operadoresCedentes.length ? raw.operadoresCedentes : DEFAULT_OPERADORES,
    estadosVenta: DEFAULT_ESTADOS,
  };
}

export function isValidVersion(version) {
  if (version === null || version === undefined || typeof version === 'boolean') {
    return false;
  }
  let v = version;
  if (typeof v === 'string') {
    const trimmed = v.trim();
    if (trimmed === '' || !/^\d+$/.test(trimmed)) {
      return false;
    }
    v = Number(trimmed);
  }
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

/**
 * Mapea los cambios del formulario de edición del drawer al DTO EditarVentaRequest de Spring Boot.
 * Cumple con:
 * 1. Control de concurrencia optimista: usa la versión original estricta (no inventa ni consulta nueva para esquivar 409).
 * 2. PATCH parcial: sólo envía campos modificados y sus dependencias directas.
 * 3. Inmutabilidad y límites: no envía numeroOrden, franjaHoraria, fechaProgramada ni actividades locales.
 * 4. Tratamiento del cliente: sólo edita datos de cliente si la venta ya tiene relación asociada (no crea relación por este PATCH).
 *    En una orden con ficha ajena (clienteFichaVisible=false) se editan los datos escritos en la orden sin id de cliente.
 *    El bloque cliente nunca lleva `id`.
 */
export function mapPresentationToEditarRequest(original, form, changed = []) {
  if (!original) {
    throw new Error('Se requiere el registro original para generar la solicitud de edición.');
  }

  const rawVersion = original.version;
  if (!isValidVersion(rawVersion)) {
    throw new Error('La orden no tiene una versión válida del servidor. Recargue el detalle antes de guardar.');
  }

  const changedSet = new Set(changed);
  if (changedSet.size === 0) {
    return null;
  }

  const payload = {
    version: Number(rawVersion),
  };

  const motivos = [];

  // Observaciones
  if (changedSet.has('observaciones')) {
    payload.observaciones = form.observaciones ?? '';
    motivos.push('observaciones');
  }

  // Plan
  if (changedSet.has('planId')) {
    payload.planId = form.planId || null;
    motivos.push('plan');
  }

  // Modalidad (CONTROL, POSTPAGO, PREPAGO)
  if (changedSet.has('modalidad')) {
    payload.modalidad = form.modalidad || null;
    motivos.push('modalidad');
  }

  // Operación y Portabilidad
  const opChanged = changedSet.has('operacion') || changedSet.has('tipoOperacion');
  const portarChanged = changedSet.has('telefonoPortar') || changedSet.has('operadorCedente');

  if (opChanged || portarChanged) {
    const opEfectiva = form.operacion || form.tipoOperacion || original.tipoOperacion;
    payload.tipoOperacion = opEfectiva;

    if (opEfectiva === 'PORTABILIDAD') {
      payload.telefonoPortar = form.telefonoPortar || '';
      payload.operadorCedente = form.operadorCedente || '';
      motivos.push('portabilidad');
    } else {
      // Al cambiar a operación no portabilidad, normalizar campos de portabilidad a null
      payload.telefonoPortar = null;
      payload.operadorCedente = null;
      motivos.push('tipo de operación');
    }
  }

  // Fechas (sólo fechaEntrega soportada por drawer)
  if (changedSet.has('fechaEntrega')) {
    payload.fechaEntrega = form.fechaEntrega ? String(form.fechaEntrega).slice(0, 10) : null;
    motivos.push('fecha de entrega');
  }

  // Ubicación y dirección de entrega
  const ubicacionKeys = ['departamento', 'provincia', 'distrito', 'direccionEntrega', 'referenciaEntrega'];
  let ubicacionModificada = false;
  for (const k of ubicacionKeys) {
    if (changedSet.has(k)) {
      payload[k] = form[k] ?? '';
      ubicacionModificada = true;
    }
  }
  if (ubicacionModificada) {
    motivos.push('dirección de entrega');
  }

  // Cliente: sólo si hay cliente existente asociado a la orden
  const clienteKeys = ['clienteNombre', 'clienteTelefono', 'clienteCorreo', 'clienteTipoDocumento'];
  const hasClienteChanges = clienteKeys.some(k => changedSet.has(k));

  if (hasClienteChanges && original.contactoOrdenDisponible) {
    // Editar desde la orden cambia solo el contacto de esta orden; la ficha se edita en Clientes.
    const contactoOrden = {};
    const value = key => {
      const raw = form[key];
      return typeof raw === 'string' ? raw.trim() : (raw ?? '');
    };
    if (changedSet.has('clienteNombre')) contactoOrden.nombreCompleto = value('clienteNombre');
    if (changedSet.has('clienteTelefono')) contactoOrden.telefono = value('clienteTelefono');
    if (changedSet.has('clienteCorreo')) contactoOrden.correo = value('clienteCorreo');
    if (Object.keys(contactoOrden).length) {
      payload.contactoOrden = contactoOrden;
      motivos.push('contacto de esta orden');
    }
  } else if (hasClienteChanges) {
    if (!original.clienteId && original.clienteFichaVisible !== false) {
      throw new Error('Esta venta histórica no tiene cliente asociado. Requiere regularización para vincular un cliente.');
    }

    // El servicio backend conserva el numeroDocumento existente en BD.
    // Para teléfono y correo: diferenciar limpieza explícita de ausencia de modificación.
    let telefonoFinal = original.clienteTelefono || null;
    if (changedSet.has('clienteTelefono')) {
      const trimmedTel = typeof form.clienteTelefono === 'string' ? form.clienteTelefono.trim() : (form.clienteTelefono ?? '');
      telefonoFinal = trimmedTel === '' ? '' : trimmedTel;
    }

    let correoFinal = original.clienteCorreo || null;
    if (changedSet.has('clienteCorreo')) {
      const trimmedMail = typeof form.clienteCorreo === 'string' ? form.clienteCorreo.trim() : (form.clienteCorreo ?? '');
      correoFinal = trimmedMail === '' ? '' : trimmedMail;
    }

    let nombreFinal = original.clienteNombre;
    if (changedSet.has('clienteNombre')) {
      nombreFinal = form.clienteNombre ? String(form.clienteNombre).trim() : '';
    }

    let tipoDocFinal = original.clienteTipoDocumento || 'DNI';
    if (changedSet.has('clienteTipoDocumento')) {
      tipoDocFinal = form.clienteTipoDocumento || tipoDocFinal;
    }

    payload.cliente = {
      tipoDocumento: tipoDocFinal,
      numeroDocumento: original.clienteNumeroDocumento,
      nombreCompleto: nombreFinal,
      telefonoPrincipal: telefonoFinal,
      correo: correoFinal,
    };
    motivos.push('datos del cliente');
  }

  // Si no se modificó ningún campo soportado en el servidor (ej. sólo franjaHoraria),
  // se retorna null para evitar enviar un PATCH sin cambios reales que incremente versión.
  if (motivos.length === 0) {
    return null;
  }

  payload.motivoEdicion = `Actualizó: ${motivos.join(', ')}`;

  return payload;
}
