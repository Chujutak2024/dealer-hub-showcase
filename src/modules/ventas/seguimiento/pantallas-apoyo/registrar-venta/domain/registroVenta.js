// Registration currently accepts DNI holders. Keep optional email handling at the write boundary.
import { FORM_DEFAULTS, validarCliente, validarVenta } from '../../../../domain/ventaForm.js';
import {REGISTRO_INPUT_LIMITS,REGISTRO_TEXT_LIMITS,normalizarEntradaRegistro,validarEntradaRegistro} from './registroInputs.js';

export const REGISTRO_OPERADORES = ['NOVA', 'ANDINA', 'PACIFICA', 'ORBITA'];
export const REGISTRO_MODALIDADES = ['CONTROL', 'PREPAGO'];
// Texto neutro: igual para un DNI desconocido y uno fuera de alcance (privacidad).
export const REGISTRO_CLIENTE_AYUDA = 'Completa los datos del cliente.';

export function fechaEntregaRapida(offset = 0, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const date = new Date(`${values.year}-${values.month}-${values.day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function nuevoRegistroVenta(now = new Date()) {
  return { ...FORM_DEFAULTS, asesorId: '', operadorCedente: '', modalidad: '', fechaEntrega: fechaEntregaRapida(0, now) };
}

export function prepararRegistroVenta(form) {
  const normalized=Object.fromEntries(Object.keys(REGISTRO_INPUT_LIMITS).map(key=>[key,normalizarEntradaRegistro(key,form[key])]));
  return { ...form, ...normalized, ...(form.operacion === 'LINEA_NUEVA' ? { telefonoPortar: '', operadorCedente: '' } : {}), clienteTipoDocumento: 'DNI', clienteNombre: normalizarEntradaRegistro('clienteNombre',form.clienteNombre).trim(), clienteCorreo: String(form.clienteCorreo || '').trim() || null };
}

export function asesorRegistro(form, asesores) {
  return asesores.find(asesor => String(asesor.id) === String(form.asesorId) && asesor.activo !== false) || null;
}

const OPERACION_PLAN = { PORTABILIDAD: 'permitePortabilidad', LINEA_NUEVA: 'permiteLineaNueva' };
const OPERACION_LABEL = { PORTABILIDAD: 'portabilidad', LINEA_NUEVA: 'línea nueva' };

/** Planes que el backend acepta para la operación (ReglasVentaMovil.validarCompatibilidadPlan). */
export function planCompatible(plan, operacion) {
  if (operacion === 'MIGRACION') return plan?.modalidad === 'POSTPAGO';
  const flag = OPERACION_PLAN[operacion];
  return !flag || plan?.[flag] !== false;
}
export function planesCompatibles(planes = [], operacion) {
  return planes.filter(plan => plan?.activo !== false && planCompatible(plan, operacion));
}
/** Al cambiar la operación, un plan que deja de ser compatible se limpia en vez de quedar elegido en silencio. */
export function limpiarPlanIncompatible(form, planes = []) {
  if (!form?.planId) return form;
  const plan = planes.find(item => String(item.id) === String(form.planId));
  return plan && !planCompatible(plan, form.operacion) ? { ...form, planId: '' } : form;
}

export const REGISTRO_FIELD_LABELS = Object.freeze({
  linea: 'Línea existente', planActual: 'Plan actual', modalidadActual: 'Modalidad actual',
  referenciaGrabacion: 'Referencia de la grabación',
  asesorId: 'Asesor responsable', numeroOrden: 'N° de orden', telefonoPortar: 'N° a portar', operadorCedente: 'Operador origen',
  modalidad: 'Modalidad', planId: 'Plan elegido', clienteTelefono: 'N° de contacto', clienteNombre: 'Nombre completo',
  clienteNumeroDocumento: 'DNI', clienteCorreo: 'Correo electrónico', fechaEntrega: 'Fecha de entrega', franjaHoraria: 'Franja horaria',
  departamento: 'Departamento', provincia: 'Provincia', distrito: 'Distrito', direccionEntrega: 'Dirección', puntoRecojo: 'Punto de recojo',
});

/** Aviso visible cuando Guardar no puede enviar: nombra los campos en el orden del formulario. */
export function resumenErroresRegistro(errors = {}) {
  const keys = Object.keys(REGISTRO_FIELD_LABELS).filter(key => errors[key]);
  const extra = Object.keys(errors).filter(key => !REGISTRO_FIELD_LABELS[key]);
  const labels = [...keys.map(key => REGISTRO_FIELD_LABELS[key]), ...extra];
  if (!labels.length) return null;
  return { type: 'error', title: labels.length === 1 ? 'Falta corregir 1 campo para guardar' : 'Faltan corregir ' + labels.length + ' campos para guardar',
    description: 'No se envió la venta. Revisa: ' + labels.join(', ') + '.' };
}

export function validarRegistroVenta(form, { planes, ubigeo, asesores, migration,
  correoObligatorio = migration?.correoObligatorio, contactoObligatorio,
  grabacionObligatoria = migration?.grabacionObligatoria }) {
  if (form.operacion === 'MIGRACION') {
    const errors = validarCliente(form);
    if (!asesorRegistro(form, asesores)) errors.asesorId = 'Selecciona al asesor responsable.';
    const orderError = validarEntradaRegistro('numeroOrden', form.numeroOrden);
    if (orderError) errors.numeroOrden = orderError;
    if (!/^9\d{8}$/.test(form.linea ?? '')) errors.linea = 'Ingresa nueve dígitos y empieza con 9.';
    if (!form.planActual?.trim()) errors.planActual = 'Ingresa el plan actual.';
    const permitted = form.modalidadActual === 'PREPAGO' ? migration?.prepagoPostpago
      : form.modalidadActual === 'POSTPAGO' && migration?.postpagoPostpago;
    if (!migration?.habilitada || !permitted) errors.modalidadActual = 'Selecciona una modalidad de origen habilitada.';
    if (!planesCompatibles(planes, 'MIGRACION').some(plan => plan.id === form.planId)) errors.planId = 'Selecciona un plan destino vigente.';
    if (correoObligatorio && !form.clienteCorreo) errors.clienteCorreo = 'Ingresa el correo del titular.';
    if (contactoObligatorio && !form.clienteTelefono) errors.clienteTelefono = 'Ingresa un número de contacto.';
    else if (form.clienteTelefono) {
      const contactError = validarEntradaRegistro('clienteTelefono', form.clienteTelefono);
      if (contactError) errors.clienteTelefono = contactError;
    }
    if (grabacionObligatoria && !form.referenciaGrabacion?.trim()) errors.referenciaGrabacion = 'Ingresa la referencia de la grabación.';
    return errors;
  }
  const errors = validarVenta(form, planes, ubigeo);
  if (correoObligatorio && !form.clienteCorreo) errors.clienteCorreo = 'Ingresa el correo del titular.';
  if (contactoObligatorio && !form.clienteTelefono) errors.clienteTelefono = 'Ingresa un número de contacto.';
  if (form.clienteNombre?.length > REGISTRO_TEXT_LIMITS.clienteNombre) errors.clienteNombre = 'Ingresa un nombre de hasta 200 caracteres.';
  const plan = planes.find(item => item.id === form.planId);
  if (form.planId && (!plan || plan.activo === false)) errors.planId = 'Este plan ya no está vigente. Elige otro plan.';
  else if (plan && !planCompatible(plan, form.operacion)) errors.planId = 'Este plan no admite ' + (OPERACION_LABEL[form.operacion] || 'esta operación') + '. Elige otro plan.';
  for(const key of Object.keys(REGISTRO_INPUT_LIMITS)){
    if(key==='telefonoPortar'&&form.operacion!=='PORTABILIDAD')continue;
    const error=validarEntradaRegistro(key,form[key]);if(error)errors[key]=error;
  }
  if (!asesorRegistro(form, asesores)) errors.asesorId = 'Selecciona al asesor responsable de esta venta.';
  if (!REGISTRO_MODALIDADES.includes(form.modalidad)) errors.modalidad = 'Selecciona Control o Prepago.';
  if (form.operacion === 'PORTABILIDAD' && !REGISTRO_OPERADORES.includes(form.operadorCedente)) errors.operadorCedente = 'Selecciona Nova, Andina, Pacifica u Orbita.';
  return errors;
}
