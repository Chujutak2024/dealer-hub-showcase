import { Fragment, useState } from 'react';
import { Search, UserRound } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmInput } from '../fields/CrmFields.jsx';
import { FigmaCheckbox } from '../FigmaCheckbox.jsx';
import { CrmFilterControl } from './CrmFilterControl.jsx';
import { CrmFilterError } from './CrmFilterError.jsx';
import { enabledValues, searchFilterOptions, toggleFilterValue } from './filterOptions.js';

export function CrmMultiSelectFilter({ controller, id = 'people', label, title = label, options, values, onValuesChange, renderOption, extraActions, searchLabel = 'Buscar opción', placeholder = 'Buscar...', allLabel = 'Todas las opciones', emptyLabel = 'No hay opciones disponibles.', loading, skeleton, error, onRetry, retryLabel, onSave, family, width = 420, icon = <UserRound size={16} aria-hidden="true" /> }) {
  const [query, setQuery] = useState('');
  const available = enabledValues(options), visible = searchFilterOptions(options, query);
  return <CrmFilterControl controller={controller} id={id} label={label} title={title} active={values.length > 0} icon={icon} width={width} family={family} panelClassName="crm-advisor-panel" loading={loading} skeleton={skeleton}>
    {({ close }) => <><div className="crm-panel-heading crm-small-heading"><h2>{title}</h2>{onSave && <CrmButton disabled={!values.length} onClick={() => { onSave(); close(); }}>Guardar vista</CrmButton>}</div>
      {error ? <CrmFilterError error={error} onRetry={onRetry} retryLabel={retryLabel} /> : <>
        <label className="crm-search-field crm-filter-option-search"><Search size={16} aria-hidden="true" /><CrmInput aria-label={searchLabel} placeholder={placeholder} value={query} onChange={event => setQuery(event.target.value)} /></label>
        <div className="crm-filter-bulk"><CrmButton disabled={!available.length || available.every(value => values.includes(value))} onClick={() => onValuesChange(available)}>Seleccionar todos</CrmButton><CrmButton disabled={!values.length} onClick={() => onValuesChange([])}>Limpiar</CrmButton><small>{values.length ? `${values.length} seleccionados` : allLabel}</small>{extraActions}</div>
        <div className="crm-advisor-list">{visible.map(option => {
          const selected = values.includes(option.value), select = () => { if (!option.disabled) onValuesChange(toggleFilterValue(values, option.value)); };
          return <Fragment key={option.value}>{renderOption ? renderOption(option, selected, select) : <label className={`crm-filter-choice ${selected ? 'is-active' : ''}`}><FigmaCheckbox checked={selected} disabled={option.disabled} onChange={select} />{option.label}</label>}</Fragment>;
        })}</div>{!visible.length && <p className="crm-caption" role="status">{options.length ? 'Sin coincidencias.' : emptyLabel}</p>}
      </>}
    </>}
  </CrmFilterControl>;
}
