import { CrmDropdown } from '../fields/CrmDropdown.jsx';
import { CrmNativeSelect } from '../fields/CrmFields.jsx';
import { ChevronDown } from 'lucide-react';

export function CrmSelectFilter({ label, showLabel = true, options, value, onValueChange, variant = 'dropdown', icon, className = '', ...props }) {
  if (variant === 'native') return <label className={`crm-filter-select ${className}`}>{icon}<CrmNativeSelect aria-label={label} value={value} onChange={event => onValueChange(event.target.value)} {...props}>
    {options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
  </CrmNativeSelect><ChevronDown size={14} aria-hidden="true" /></label>;
  if (variant === 'toolbar') return <div className={`crm-filter-toolbar-select ${className}`}><CrmDropdown label={label} options={options} value={value} onValueChange={onValueChange} size="toolbar" triggerClassName="crm-toolbar-control crm-filter-trigger" {...props} /></div>;
  return <div className={`crm-field ${className}`}>{showLabel && <span>{label}</span>}<CrmDropdown label={label} options={options} value={value} onValueChange={onValueChange} size="toolbar" {...props} /></div>;
}
