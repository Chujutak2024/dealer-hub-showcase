import { CrmInput, CrmTextarea } from '../../../../core/ui/fields/CrmFields.jsx';
import { FigmaIcon } from '../../../../core/ui/FigmaIcon.jsx';
import { CrmDropdown } from '../../../../core/ui/fields/CrmDropdown.jsx';
import { CrmFormFieldLabel } from '../../../../core/ui/forms/CrmFormLayout.jsx';
export function VentaField({ field, label, labelIcon, form, onChange, errors = {}, required = false, options, onOptionsOpen, optionsLoading = false, type = 'text', placeholder = '', span = false, iconPrefix = 'f39_823', readOnly = false, inputProps = {}, searchable = false }) {
  const error = errors[field];
  return <label className={`venta-field ${span ? 'venta-field-wide' : ''} ${error ? 'has-error' : ''}`}>
    <CrmFormFieldLabel label={label} required={required} icon={labelIcon} />
    <span className={`venta-field-control ${type === 'date' ? 'venta-date-control' : ''}`}>
      {type === 'date' && <FigmaIcon name={iconPrefix + '_imgCalendar'} />}
      {options ? <CrmDropdown searchable={searchable} name={field} label={label} aria-required={required} aria-invalid={Boolean(error)} aria-describedby={error ? field + '-error' : undefined} aria-busy={optionsLoading || undefined} onOpen={onOptionsOpen} options={options} optionsLoading={optionsLoading} value={form[field] || ''} disabled={readOnly} icon={iconPrefix + '_imgChevron'} onValueChange={value => onChange(field, value)} /> :
        type === 'textarea' ? <CrmTextarea {...inputProps} name={field} aria-label={label} value={form[field] || ''} placeholder={placeholder} onChange={e => onChange(field, e.target.value)} readOnly={readOnly} /> :
        <CrmInput {...inputProps} name={field} aria-label={label} aria-required={required} aria-invalid={Boolean(error)} aria-describedby={error ? field + '-error' : undefined} type={type} value={form[field] || ''} placeholder={placeholder} readOnly={readOnly} onChange={e => onChange(field, e.target.value)} />}
    </span>
    {error && <small id={field + '-error'}>{error}</small>}
  </label>;
}
