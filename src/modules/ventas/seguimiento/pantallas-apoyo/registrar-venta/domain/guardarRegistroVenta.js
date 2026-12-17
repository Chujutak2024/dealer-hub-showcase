import { asesorRegistro } from './registroVenta.js';

// La unicidad se resuelve transaccionalmente en el backend. No exportar el
// histórico completo ni exigir permiso de exportación para registrar una venta.
export async function guardarRegistroVenta(registro, catalogs, api) {
  const plan = catalogs.planes.find(item => item.id === registro.planId);
  const asesor = asesorRegistro(registro, catalogs.asesores);
  return api.crearVenta({ ...registro, tipoOperacion: registro.operacion,
    formaRegistro: 'MANUAL', estadoVenta: 'CREADA', asesorId: asesor?.id,
    asesorNombre: asesor?.nombre, asesorEquipo: asesor?.equipo,
    nombrePlan: plan?.nombre, precioPlan: plan?.precioMensual });
}

// Rechazos del backend que pertenecen al campo Plan. Se decide por details.motivo, nunca por el texto.
const PLAN_MOTIVOS = Object.freeze({
  PLAN_NO_PERMITE_PORTABILIDAD: 'Este plan no admite portabilidad. Elige otro plan.',
  PLAN_NO_PERMITE_LINEA_NUEVA: 'Este plan no admite línea nueva. Elige otro plan.',
  PLAN_INACTIVO: 'Este plan ya no está vigente. Elige otro plan.',
});

export function motivoError(error) {
  const details = error?.details;
  if (Array.isArray(details)) return details.find(item => item?.motivo)?.motivo || null;
  return details?.motivo || null;
}

export function errorGuardarRegistro(error) {
  const motivo = motivoError(error);
  const fields = error?.code === 'VENTAS_DUPLICATE_ORDER'
    ? { numeroOrden: 'Esta orden ya existe. Revisa el número.' }
    : PLAN_MOTIVOS[motivo] && error?.status < 500 ? { planId: PLAN_MOTIVOS[motivo] } : {};
  const base = { fields, notice: { type: 'error', title: 'No se guardó la venta',
    description: 'Tus datos se conservan. No pudimos completar el registro.' } };
  if (error?.code === 'REQUEST_TIMEOUT' || error?.code === 'REQUEST_ABORTED' || error?.code === 'NETWORK_UNAVAILABLE') {
    return { fields, notice: { type: 'error', title: 'No se pudo confirmar el guardado',
      description: 'Tus datos se conservan. Comprueba el número de orden en Ventas antes de volver a guardar.' } };
  }
  if (error?.status === 401) base.notice.description = 'Tu sesión expiró. Inicia sesión para continuar. Tus datos se conservan en este formulario.';
  else if (error?.code === 'AUTH_CSRF_REJECTED') base.notice.description = 'La validación de sesión venció. Vuelve a guardar para renovarla. Tus datos se conservan.';
  else if (error?.status === 403) base.notice.description = 'Tu usuario no tiene permiso para registrar esta venta o para usar el asesor seleccionado.';
  else if (['VENTAS_DUPLICATE_ORDER', 'VENTAS_VALIDATION_ERROR', 'VALIDATION_ERROR', 'RESOURCE_NOT_FOUND', 'ASESOR_INACTIVO', 'VENTAS_STATE_NOT_SUPPORTED', 'GEOGRAPHIC_REVISION_REQUIRED'].includes(error?.code) && error?.status < 500) {
    base.notice.description = error.message || base.notice.description;
  } else if (error?.status >= 500) base.notice.description = 'El servidor no pudo completar el registro. Tus datos se conservan. Si persiste, informa el código ' + (error.status || 500) + '.';
  return base;
}
