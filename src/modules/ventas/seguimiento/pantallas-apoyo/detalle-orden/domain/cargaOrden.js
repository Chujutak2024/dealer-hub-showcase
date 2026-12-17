// X-3: «No se pudo cargar la orden» distingue la causa en vez de un mensaje único.
export function mensajeCargaOrden(error) {
  const status = Number(error?.status) || 0;
  const code = error?.code || '';
  if (status === 401 || code === 'AUTH_CSRF_REJECTED' || code === 'CSRF_RETRY_FAILED' || /^AUTH_/.test(code)) {
    return { kind: 'session', title: 'Tu sesión venció', description: 'Inicia sesión de nuevo para ver esta orden.', retry: false };
  }
  if (status === 404 || code === 'RESOURCE_NOT_FOUND') {
    return { kind: 'not_found', title: 'Orden no encontrada', description: 'Esta orden no existe o ya no está disponible.', retry: false };
  }
  if (status === 403 || code === 'ACCESS_DENIED') {
    return { kind: 'forbidden', title: 'Sin acceso a esta orden', description: 'Tu usuario no tiene permiso para ver esta orden.', retry: false };
  }
  const suffix = status ? ' (código ' + status + ')' : code ? ' (' + code + ')' : '';
  return { kind: 'other', title: 'No se pudo cargar la orden', description: 'Ocurrió un error al consultar la orden' + suffix + '. Vuelve a intentarlo.', retry: true };
}

// Catálogos (planes/ubigeo) que no cargan no impiden ver la orden: queda en solo lectura.
export const CATALOGOS_SOLO_LECTURA = 'No se pudieron cargar los catálogos: la orden se muestra en solo lectura. Recarga para editar.';

const ORIGEN_NOTAS = Object.freeze({
  RECUPERADO_ENTREGA: 'Teléfono recuperado del contacto de entrega: puede ser de otra persona.',
  RECUPERADO_HISTORIAL: 'Contacto recuperado del historial de esta orden.',
  SIN_DATO: 'Esta orden histórica no guardó su contacto.',
});
export const notaOrigenContacto = origen => ORIGEN_NOTAS[origen] || null;
export const SOLO_CAMBIA_ESTA_ORDEN = 'Solo cambia esta orden.';
