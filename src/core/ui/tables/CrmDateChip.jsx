import { CalendarDays } from 'lucide-react';
import { dateChipPresentation } from './datePresentation.js';

export function CrmDateChip({ value, end, fallback = 'Sin fecha', tone = 'neutral', progress, icon = false, className = '', onClick, ...props }) {
  const date = dateChipPresentation(value, end, fallback);
  const Tag = onClick ? 'button' : 'span';
  const amount = Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : null;
  return <Tag {...props} type={onClick ? 'button' : undefined} onClick={onClick} title={props.title || date.fullLabel}
    className={`crm-table-chip crm-date-chip ${onClick ? 'is-editable' : ''} ${className}`} data-tone={tone} data-range={date.range || undefined}>
    {amount !== null && <span className="crm-date-chip-progress" style={{ width: `${amount}%` }} aria-hidden="true" />}
    {icon && <CalendarDays size={13} aria-hidden="true" />}
    <span className="crm-date-chip-label" aria-hidden={date.range || undefined}>{date.valid && !date.range ? <time dateTime={value} aria-label={date.fullLabel}>{date.label}</time> : <span>{date.label}</span>}</span>
    {date.valid && date.range && <span className="sr-only">Del <time dateTime={value}>{date.fullLabel.split(' al ')[0]}</time> al <time dateTime={end}>{date.fullLabel.split(' al ')[1]}</time>.</span>}
  </Tag>;
}
