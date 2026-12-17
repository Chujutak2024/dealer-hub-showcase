import { CrmInput } from '../../../../../core/ui/fields/CrmFields.jsx';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fechaISO } from '../../../domain/seguimientoModel.js';
import { localRegistrationTime } from '../../../domain/tablePresentation.js';

const isoOf = date => date.toISOString().slice(0, 10);
const monthOf = iso => iso.slice(0, 7) + '-01';
const monthLabel = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export function SeguimientoDeliveryCalendar({ value, saving, error, onSave }) {
  const initial = fechaISO(value) || localRegistrationTime().fechaCreacion;
  const [draft, setDraft] = useState(fechaISO(value));
  const [month, setMonth] = useState(monthOf(initial));
  const [focused, setFocused] = useState(initial);
  const grid = useRef(null);
  const first = new Date(month + 'T12:00:00Z');
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const blanks = (first.getUTCDay() + 6) % 7;
  function moveMonth(direction) {
    const date = new Date(first); date.setUTCMonth(date.getUTCMonth() + direction);
    const next = isoOf(date); setMonth(next); setFocused(next);
  }
  function moveFocus(event, iso) {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const date = new Date(iso + 'T12:00:00Z');
    const weekday = (date.getUTCDay() + 6) % 7;
    const delta = event.key === 'Home' ? -weekday : event.key === 'End' ? 6 - weekday : moves[event.key];
    if (delta === undefined) return;
    event.preventDefault(); date.setUTCDate(date.getUTCDate() + delta);
    const next = isoOf(date); setMonth(monthOf(next)); setFocused(next);
    requestAnimationFrame(() => grid.current?.querySelector(`[data-date="${next}"]`)?.focus());
  }
  return <>
    <h2>Fecha de entrega</h2>
    <label className="crm-calendar-input">Fecha<CrmInput type="date" aria-label="Fecha de entrega" value={draft} disabled={saving} onChange={e => { setDraft(e.target.value); if (fechaISO(e.target.value)) { setMonth(monthOf(e.target.value)); setFocused(e.target.value); } }} /></label>
    <div className="crm-calendar-heading"><button type="button" aria-label="Mes anterior" disabled={saving} onClick={() => moveMonth(-1)}><ChevronLeft size={16} aria-hidden="true" /></button>
      <strong aria-live="polite">{monthLabel.format(first)}</strong><button type="button" aria-label="Mes siguiente" disabled={saving} onClick={() => moveMonth(1)}><ChevronRight size={16} aria-hidden="true" /></button></div>
    <div className="crm-delivery-calendar" ref={grid} role="group" aria-label="Días del mes">
      {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map(day => <span key={day} aria-hidden="true">{day}</span>)}
      {Array.from({ length: blanks }, (_, i) => <span key={'blank-' + i} />)}
      {Array.from({ length: days }, (_, i) => {
        const iso = month.slice(0, 7) + '-' + String(i + 1).padStart(2, '0');
        return <button type="button" key={iso} data-date={iso} aria-label={iso} aria-pressed={draft === iso} tabIndex={focused === iso ? 0 : -1} disabled={saving}
          onKeyDown={e => moveFocus(e, iso)} onFocus={() => setFocused(iso)} onClick={() => { setDraft(iso); onSave(iso); }}>{i + 1}</button>;
      })}
    </div>
    {error && <p role="alert">{error}</p>}
    <button type="button" className="crm-button crm-button-primary" disabled={saving || !fechaISO(draft)} onClick={() => onSave(draft)}>{saving ? 'Guardando…' : 'Aplicar fecha'}</button>
  </>;
}
