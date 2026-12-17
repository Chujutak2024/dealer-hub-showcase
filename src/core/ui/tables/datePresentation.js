const shortFormat = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', timeZone: 'UTC' });
const fullFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function calendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}
export function formatDateLabel(value, fallback = 'Sin fecha') {
  const date = calendarDate(value);
  return date ? shortFormat.formatToParts(date).filter(part => ['day', 'month'].includes(part.type)).map(part => part.value.replace(/\.$/, '')).join(' ') : fallback;
}
export function dateChipPresentation(value, end, fallback = 'Sin fecha') {
  const first = calendarDate(value), last = end === undefined ? first : calendarDate(end);
  if (!first || !last || last < first) return { label: fallback, fullLabel: fallback, valid: false, range: false };
  const a = formatDateLabel(value), b = formatDateLabel(end || value);
  const range = end !== undefined && end !== value;
  const sameMonth = value.slice(0, 7) === (end || value).slice(0, 7);
  const sameYear = value.slice(0, 4) === (end || value).slice(0, 4);
  const label = !range ? a : sameMonth ? `${a.slice(0, 2)}–${b}` : sameYear ? `${a}–${b}` : `${a} ${value.slice(0, 4)}–${b} ${end.slice(0, 4)}`;
  return { label, fullLabel: range ? `${fullFormat.format(first)} al ${fullFormat.format(last)}` : fullFormat.format(first), valid: true, range };
}
