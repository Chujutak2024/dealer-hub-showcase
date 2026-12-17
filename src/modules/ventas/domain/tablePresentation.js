import { estadoId, fechaISO } from './seguimientoModel.js';
import { dateChipPresentation, formatDateLabel } from '../../../core/ui/tables/datePresentation.js';

const numberFormat = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
export const tableNumber = value => Number.isFinite(value) ? numberFormat.format(value) : '—';
export const tablePercent = value => Number.isFinite(value) ? tableNumber(value) + '%' : '—';
export const tableMoney = value => Number.isFinite(value) ? 'S/ ' + tableNumber(value) : '—';
export function tablePlan(name, price) {
  const fullName = String(name ?? '').trim();
  const amount = fullName.match(/\b\d+[.,]\d{2}\b/);
  const family = fullName.match(/^(ILIMITADO|FLASH)\b/i)?.[1];
  const prefix = amount ? fullName.slice(0,amount.index).replace(/(?:\s+DE)?\s*S\s*\/\s*$/i,'').trim() : fullName;
  const label = family?.toUpperCase() || prefix || fullName || '—';
  const parsedPrice = amount ? Number(amount[0].replace(',','.')) : null;
  const value = Number.isFinite(price) && price >= 0 ? price : parsedPrice;
  const priceLabel = Number.isFinite(value) ? value.toFixed(2) : '';
  const technology = /(?:^|[^a-z0-9])5\s*G(?:$|[^a-z0-9])/i.test(fullName) ? '5G' : '';
  return {label,detail:[priceLabel,technology].filter(Boolean).join(' '),fullName};
}
export function tablePeriod(start, end, fallback = '—') {
  const first = fechaISO(start), last = fechaISO(end);
  return first && last ? dateChipPresentation(first, last, fallback).label : fallback;
}

const dateFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export function tableDate(value) {
  const iso = fechaISO(value);
  return iso ? { iso, label: dateFormat.format(new Date(iso + 'T12:00:00Z')) } : { iso: '', label: '—' };
}
export function advisorWords(name, nickname = '') {
  return (String(nickname ?? '').trim() || String(name ?? '').trim()).split(/\s+/).filter(Boolean).slice(0, 2);
}
export function tableTime(value) {
  const match = String(value || '').match(/^(\d{2}):(\d{2})(?::\d{2})?$/);
  return match && Number(match[1]) < 24 && Number(match[2]) < 60 ? match[1] + ':' + match[2] : '';
}
const shortDateFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const shiftDay = (iso, days) => new Date(Date.parse(iso + 'T12:00:00Z') + days * 86400000).toISOString().slice(0, 10);
export function creationDate(value, now = new Date()) {
  const iso = fechaISO(value);
  if (!iso) return { iso: '', label: '—' };
  const today = localRegistrationTime(now).fechaCreacion;
  const label = iso === today ? 'Hoy' : iso === shiftDay(today, -1) ? 'Ayer' : shortDateFormat.format(new Date(iso + 'T12:00:00Z')).replaceAll('.', '');
  return { iso, label };
}
export function deliveryPresentation(venta, now = new Date()) {
  const iso = fechaISO(venta.fechaEntrega);
  if (!iso) return { iso: '', label: 'Sin fecha', tone: 'empty' };
  const label = formatDateLabel(iso);
  const today = localRegistrationTime(now).fechaCreacion;
  const tone = estadoId(venta.estadoVenta) === 'ACTIVADA' ? 'delivered' : iso < today ? 'elapsed' : 'pending';
  return { iso, label, tone };
}
export function localRegistrationTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return { fechaCreacion: `${values.year}-${values.month}-${values.day}`, horaCreacion: `${values.hour}:${values.minute}` };
}
