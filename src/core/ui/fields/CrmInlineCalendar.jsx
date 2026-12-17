import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { calendarDate } from '../tables/datePresentation.js';

const monthLabel = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayLabel = new Intl.DateTimeFormat('es-PE', { dateStyle: 'full', timeZone: 'UTC' });
const weekdays = [['Lun', 'lunes'], ['Mar', 'martes'], ['Mié', 'miércoles'], ['Jue', 'jueves'],
  ['Vie', 'viernes'], ['Sáb', 'sábado'], ['Dom', 'domingo']];

export function CrmInlineCalendar({ value, range, initialDate, min, max, disabled, onChange, label }) {
  const [requestedMonth, setVisibleMonth] = useState(() => (value || range?.start || initialDate).slice(0, 7));
  const firstMonth = min?.slice(0, 7) || '0001-01';
  const lastMonth = max?.slice(0, 7) || '9999-12';
  const visibleMonth = range && requestedMonth < firstMonth ? firstMonth : requestedMonth;
  const first = calendarDate(visibleMonth + '-01');
  const month = first.getUTCMonth();
  const offset = (first.getUTCDay() + 6) % 7;
  const adjacent = delta => {
    const date = new Date(first);
    date.setUTCMonth(month + delta);
    return date;
  };
  const end = adjacent(1);
  end.setUTCDate(0);
  const move = delta => setVisibleMonth(adjacent(delta).toISOString().slice(0, 7));

  return <div role="group" aria-label={label} className="rounded-lg border border-solid border-[var(--crm-line)] p-2">
    <div className="flex items-center justify-between">
      <CrmButton variant="ghost" aria-label="Mes anterior" disabled={disabled || visibleMonth <= firstMonth}
        onClick={() => move(-1)}><ChevronLeft size={16} aria-hidden="true" /></CrmButton>
      <strong className="capitalize" aria-live="polite">{monthLabel.format(first)}</strong>
      <CrmButton variant="ghost" aria-label="Mes siguiente" disabled={disabled || visibleMonth >= lastMonth}
        onClick={() => move(1)}><ChevronRight size={16} aria-hidden="true" /></CrmButton>
    </div>
    <div className="mt-2 grid grid-cols-7 gap-1 text-center">
      {weekdays.map(([short, full]) => <abbr key={short} title={full} className="no-underline">{short}</abbr>)}
      {Array.from({ length: offset }, (_, index) => <span key={'blank-' + index} />)}
      {Array.from({ length: end.getUTCDate() }, (_, index) => {
        const day = index + 1;
        const iso = visibleMonth + '-' + String(day).padStart(2, '0');
        const selected = value === iso || range?.start === iso || range?.end === iso;
        const inside = Boolean(range?.end && range.start < iso && iso < range.end);
        return <CrmButton key={iso} size="small" variant={selected ? 'primary' : 'ghost'}
          className={inside ? '!min-w-0 !px-0 !bg-[var(--crm-selected)]' : '!min-w-0 !px-0'}
          aria-pressed={selected || inside}
          aria-label={dayLabel.format(calendarDate(iso))} aria-current={iso === initialDate ? 'date' : undefined}
          disabled={disabled || (Boolean(min) && iso < min && !selected) || (Boolean(max) && iso > max)}
          onClick={() => onChange(iso)}>{day}</CrmButton>;
      })}
    </div>
  </div>;
}
