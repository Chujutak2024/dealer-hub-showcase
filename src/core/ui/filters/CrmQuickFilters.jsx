import { SlidersHorizontal } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmInput } from '../fields/CrmFields.jsx';
import { CrmHorizontalScroll } from '../tables/CrmDataTable.jsx';
import { CrmFilterControl } from './CrmFilterControl.jsx';
import { CrmSelectFilter } from './CrmSelectFilter.jsx';
import { CrmFilterError } from './CrmFilterError.jsx';
import { enabledValues, toggleFilterValue } from './filterOptions.js';

function Section({ section, family }) {
  const { type = 'choice', label, options = [], value, values = [], onChange } = section;
  const available = enabledValues(options);
  return <div className={`crm-filter-section ${type === 'select' ? 'crm-filter-select-section' : ''} ${section.className || ''}`}>
    <div className="crm-filter-title"><strong>{label}{type === 'multi' && values.length ? ` · ${values.length}` : ''}</strong>{section.onClear && <CrmButton disabled={section.clearDisabled} onClick={section.onClear}>Limpiar</CrmButton>}</div>
    {section.error ? <CrmFilterError error={section.error} onRetry={section.onRetry} /> : <>
      {type === 'multi' && <div className="crm-filter-bulk"><CrmButton aria-label={`Seleccionar todos: ${label}`} disabled={!available.length || available.every(item => values.includes(item))} onClick={() => onChange(available)}>Todos</CrmButton>{section.showClear !== false && <CrmButton aria-label={`Limpiar: ${label}`} disabled={!values.length} onClick={() => onChange([])}>Limpiar</CrmButton>}</div>}
      {['choice','multi'].includes(type) && <div className={type === 'multi' ? 'crm-plan-list' : 'crm-filter-choices'}>{options.map(option => {
        const selected = type === 'multi' ? values.includes(option.value) : value === option.value;
        const offValue = section.toggleOffValue !== undefined ? section.toggleOffValue : section.neutralValue;
        return <CrmButton key={option.value} className={`crm-filter-choice ${selected && option.value !== section.neutralValue ? 'is-active' : ''}`} aria-pressed={selected} disabled={option.disabled} title={option.title} onClick={() => onChange(type === 'multi' ? toggleFilterValue(values, option.value) : selected && offValue !== undefined ? offValue : option.value)}>{option.icon}{option.label}{option.description && <small className="crm-filter-option-description">{option.description}</small>}</CrmButton>;
      })}{!options.length && <p className="crm-caption" role="status">{section.emptyLabel || 'No hay opciones disponibles.'}</p>}</div>}
      {type === 'select' && <CrmSelectFilter label={label} showLabel={false} options={options} value={value} onValueChange={onChange} family={family} />}
      {type === 'fields' && section.fields.map(field => field.type === 'date' ? <label className="crm-field" key={field.id}><span>{field.label}</span><CrmInput type="date" aria-label={field.label} value={field.value} min={field.min} max={field.max} onChange={event => field.onChange(event.target.value)} /></label> : <CrmSelectFilter key={field.id} label={field.label} options={field.options} disabled={field.disabled} value={field.value} onValueChange={field.onChange} family={family} />)}
    </>}
  </div>;
}

export function CrmQuickFilters({ controller, id = 'filters', label = 'Filtros', title = 'Filtros rápidos', activeCount = 0, sections = [], additionalSections = [], onReset, resetLabel = 'Limpiar todo', onSave, loading, skeleton, family, width = 614 }) {
  const allSections = [...sections, ...(additionalSections || [])];
  const compact = allSections.length > 0 && allSections.every(section => section.type === 'select');
  return <CrmFilterControl controller={controller} id={id} label={activeCount ? `${label} · ${activeCount}` : label} title={title} active={activeCount > 0} icon={<SlidersHorizontal size={16} aria-hidden="true" />} chevron={false} width={width} family={family} panelClassName={`crm-filter-panel ${compact ? 'crm-filter-panel-compact' : ''}`} loading={loading} skeleton={skeleton}>
    {({ close }) => <><div className="crm-panel-heading"><h2>{title}</h2>{onReset && <CrmButton onClick={onReset}>{resetLabel}</CrmButton>}{onSave && <CrmButton onClick={() => { onSave(); close(); }}>Guardar vista</CrmButton>}</div><CrmHorizontalScroll className="crm-quick-filters">{allSections.map(section => <Section key={section.id} section={section} family={family} />)}</CrmHorizontalScroll></>}
  </CrmFilterControl>;
}
