import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { CrmFilterControl } from './CrmFilterControl.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';

const defaultMonths = Array.from({ length:12 }, (_, index) => {
  const month = new Intl.DateTimeFormat('es-ES', { month:'long', timeZone:'UTC' }).format(new Date(Date.UTC(2020,index,1)));
  return month[0].toUpperCase() + month.slice(1);
});

export function CrmPeriodFilter({ value, onValueChange, label = 'Periodo', displayLabel, months = defaultMonths, max = new Date(), controller, family, className }) {
  const selectedYear = Number(value.slice(0,4)), selectedMonth = Number(value.slice(5,7));
  const [offset, setOffset] = useState(0);
  const year = selectedYear + offset;
  return <CrmFilterControl controller={controller} id="period" label={displayLabel || `${months[selectedMonth-1]} ${selectedYear}`} title={label} tooltip={label} icon={<CalendarDays size={16} aria-hidden="true" />} width={216} family={family} className={className} panelClassName="crm-month-panel" onOpen={() => setOffset(0)}>
    {({ close }) => <><div className="crm-year-selector"><CrmButton className="crm-icon-button" aria-label="Año anterior" onClick={() => setOffset(offset-1)}><ChevronLeft size={16} aria-hidden="true" /></CrmButton><strong>{year}</strong><CrmButton className="crm-icon-button" aria-label="Año siguiente" disabled={year>=max.getFullYear()} onClick={() => setOffset(offset+1)}><ChevronRight size={16} aria-hidden="true" /></CrmButton></div><hr />
      <div className="crm-month-list">{months.map((month,index)=>({month,index})).filter(item=>year<max.getFullYear() || item.index<=max.getMonth()).reverse().map(({month,index})=><CrmButton key={index} className={`crm-month ${year===selectedYear && index+1===selectedMonth ? 'is-active' : ''}`} onClick={()=>{onValueChange(`${year}-${String(index+1).padStart(2,'0')}`);close();}}><span className="crm-option-dot" />{month}</CrmButton>)}</div></>}
  </CrmFilterControl>;
}
