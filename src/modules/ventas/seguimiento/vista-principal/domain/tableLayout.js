import { TODAS_LAS_COLUMNAS, COLUMNAS_PREDETERMINADAS } from '../constants/columnasConstants.js';
import { ESTADOS, estadoId } from '../../../domain/seguimientoModel.js';
import { COLUMN_PRESETS, columnHeaderMinimum } from '../../../../../core/ui/tables/columnPresentation.js';

const defaults = { dni:100, estado:132, comentario:258 };
export function columnBounds(id, display = 'avatar', headerWidth) {
  const column = TODAS_LAS_COLUMNAS.find(c => c.id === id);
  const preset = COLUMN_PRESETS[id === 'asesor' ? (display === 'avatar' ? 'personNickname' : 'personName') : column?.type];
  const width = defaults[id] || column?.width || 140;
  const bounds = preset ? {...preset,max:420} : { min: ['dni', 'contacto', 'portar'].includes(id) ? 88 : id === 'estado' ? 112 : 110, max: ['comentario', 'direccion', 'observaciones'].includes(id) ? 600 : 420, default: width };
  // Reserve title, sorting/menu controls and padding, even for avatar columns.
  const min = Math.max(bounds.min,Number.isFinite(headerWidth)?headerWidth:columnHeaderMinimum(column?.label,{chromeWidth:100}));
  return {...bounds,min,default:Math.max(min,bounds.default),max:Math.max(min,bounds.max)};
}
export function clampColumnWidth(id, value, display, headerWidth) {
  const bounds = columnBounds(id, display, headerWidth);
  return Math.round(Math.max(bounds.min, Math.min(bounds.max, Number.isFinite(value) ? value : bounds.default)));
}
export function sanitizeColumnWidths(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(TODAS_LAS_COLUMNAS.filter(c => Number.isFinite(value[c.id])).map(c => [c.id, clampColumnWidth(c.id, value[c.id])]));
}
export const REQUIRED_COLUMNS = ['creacion', 'asesor', 'orden'];
export function sanitizeColumnOrder(value, {required = REQUIRED_COLUMNS} = {}) {
  const known = new Set(TODAS_LAS_COLUMNAS.map(c => c.id));
  const columns = Array.isArray(value) ? [...new Set(value.filter(id => known.has(id)))] : [...COLUMNAS_PREDETERMINADAS];
  return [...columns, ...required.filter(id => !columns.includes(id))];
}
export function hideColumn(columns, id, required = REQUIRED_COLUMNS) {
  return required.includes(id) ? columns : columns.filter(c => c !== id);
}
export function moveColumn(columns, id, reference, side = 'left') {
  if (id === reference || !columns.includes(id) || !columns.includes(reference)) return columns;
  const next = columns.filter(c => c !== id);
  next.splice(next.indexOf(reference) + (side === 'right' ? 1 : 0), 0, id);
  return next;
}
export function stateDistribution(ventas) {
  const counts = new Map(ESTADOS.map(s => [s.id, 0]));
  ventas.forEach(v => {
    const id = estadoId(v.estadoVenta);
    if (!id) throw new Error('Estado de venta no reconocido: ' + v.estadoVenta);
    counts.set(id, counts.get(id) + 1);
  });
  return ESTADOS.map(s => ({ ...s, count: counts.get(s.id), percent: ventas.length ? counts.get(s.id) / ventas.length * 100 : 0 }));
}
