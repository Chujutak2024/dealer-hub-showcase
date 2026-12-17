export function hoyLima(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map(p => [p.type,p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export function diaSolicitud(venta) {
  return venta.fechaCreacionOperador || venta.fechaCreacion || null;
}
export function requiereDialogoEstado(venta, destino, now = new Date()) {
  if (venta.estadoVenta === destino) return false;
  return ['CANCELADO','PENDIENTE'].includes(destino) || (destino === 'ACTIVO' && diaSolicitud(venta) !== hoyLima(now));
}
export function validarFechaActivacion(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '') || fecha.startsWith('0000') || Number.isNaN(Date.parse(`${fecha}T12:00:00Z`)) || new Date(`${fecha}T12:00:00Z`).toISOString().slice(0,10)!==fecha) return 'Indica una fecha válida.';
  return '';
}
