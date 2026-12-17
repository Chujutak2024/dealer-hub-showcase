import { ESTADOS, fechaISO, valorColumna } from '../../../domain/seguimientoModel.js';
import { tableTime } from '../../../domain/tablePresentation.js';
import { TEXT_CELL_FIELDS } from './cellEditing.js';

export function cellCapabilities(id) {
  return { paste: Boolean(TEXT_CELL_FIELDS[id]) || ['estado', 'plan', 'entrega'].includes(id), clear: ['comentario','observaciones'].includes(id) };
}
export function clipboardCellValue(venta, id) {
  const value = valorColumna(venta, id);
  if (id === 'creacion') return [fechaISO(value), tableTime(venta.horaCreacion)].filter(Boolean).join(' ');
  return id === 'entrega' ? fechaISO(value) : value;
}
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export function pastedCellPatch(id, value, planes = []) {
  if (id === 'dni') throw new Error('El DNI es de solo lectura y no admite edición directa.');
  if (id === 'orden') throw new Error('El N° de Orden es de solo lectura y no admite edición directa.');
  if (!cellCapabilities(id).paste) throw new Error('Esta celda no admite pegado.');
  const text = String(value ?? '');
  if (text.includes('\t')) throw new Error('Pega el valor de una sola celda.');
  if (TEXT_CELL_FIELDS[id]) {
    const {field,numeric}=TEXT_CELL_FIELDS[id];
    if (numeric&&!/^\d{9}$/.test(text.trim())) throw new Error('Escribe un número de 9 dígitos.');
    return {[field]:text.trim()};
  }
  const clean = text.trim();
  if (id === 'entrega') {
    const iso = fechaISO(clean);
    if (!iso || !/^(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})$/.test(clean)) throw new Error('Usa una fecha válida: DD/MM/AAAA o AAAA-MM-DD.');
    return { fechaEntrega: iso };
  }
  if (id === 'estado') {
    const state = ESTADOS.find(s => [s.label, s.id, s.value].some(v => normalize(v) === normalize(clean)));
    if (!state) throw new Error('Selecciona un estado válido de la venta.');
    return { estadoVenta: state.value };
  }
  const plan = planes.find(p => p.id === clean || normalize(p.nombre) === normalize(clean));
  if (!plan) throw new Error('Pega el nombre de un plan disponible.');
  return { planId: plan.id, nombrePlan: plan.nombre, precioPlan: plan.precioMensual };
}
