import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmInput, CrmSearchField } from '../fields/CrmFields.jsx';
import { FigmaCheckbox } from '../FigmaCheckbox.jsx';
import { CrmTooltip } from '../CrmTooltip.jsx';
import { CrmPopover } from '../overlays/CrmPopover.jsx';
import { useCrmFilters } from './useCrmFilters.js';
import { enabledValues, searchFilterOptions, toggleFilterValue } from './filterOptions.js';

export function CrmSearchFilter({
  controller,
  value,
  onValueChange,
  label = 'Buscar',
  placeholder,
  columns,
  selectedColumns = [],
  onColumnsChange,
  family,
  variant = 'expandable',
  alwaysExpanded = false,
  className = '',
}) {
  const local = useCrmFilters(), state = controller || local;
  const [expanded, setExpanded] = useState(Boolean(alwaysExpanded || value));
  const [columnQuery, setColumnQuery] = useState('');
  const anchor = useRef(null), input = useRef(null);
  const open = state.panel?.id === 'search';
  const close = state.close;
  const isExpanded = alwaysExpanded || expanded || Boolean(value);

  useEffect(() => {
    if (variant === 'field' || alwaysExpanded || !expanded || value.trim()) return;
    const dismiss = target => {
      if (!target || anchor.current?.contains(target) || target.closest?.('.crm-search-panel')) return;
      setExpanded(false);
      if (open) close();
      requestAnimationFrame(() => window.dispatchEvent(new Event('crm-popover-position')));
    };
    const click = event => { const target = event.target; setTimeout(() => dismiss(target), 0); };
    const keyboard = event => { if (event.key === 'Tab') dismiss(document.activeElement); };
    document.addEventListener('click', click, false);
    document.addEventListener('contextmenu', click, false);
    document.addEventListener('keyup', keyboard);
    return () => {
      document.removeEventListener('click', click, false);
      document.removeEventListener('contextmenu', click, false);
      document.removeEventListener('keyup', keyboard);
    };
  }, [expanded, value, open, close, variant, alwaysExpanded]);

  if (variant === 'field') {
    return (
      <CrmSearchField
        className={className}
        icon={<Search size={16} aria-hidden="true" />}
        label={label}
        placeholder={placeholder}
        value={value}
        onChange={event => onValueChange(event.target.value)}
      />
    );
  }

  return (
    <>
      <div
        className="crm-search-slot"
        ref={anchor}
        tabIndex={-1}
        onFocus={event => { if (event.target === event.currentTarget) input.current?.focus(); }}
      >
        {isExpanded ? (
          <div className="seguimiento-search">
            <Search size={16} aria-hidden="true" />
            <CrmInput
              ref={input}
              aria-label={label}
              placeholder={placeholder}
              value={value}
              onChange={event => onValueChange(event.target.value)}
            />
            {columns && (
              <CrmTooltip text="Elegir columnas para buscar">
                <button
                  type="button"
                  className="seguimiento-search-options"
                  aria-label="Elegir columnas para buscar"
                  aria-expanded={open}
                  onClick={() => state.toggle('search', anchor.current)}
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                </button>
              </CrmTooltip>
            )}
            {(!alwaysExpanded || Boolean(value)) && (
              <button
                type="button"
                className="crm-search-close"
                aria-label={alwaysExpanded ? 'Limpiar búsqueda' : 'Cerrar búsqueda y limpiar'}
                onClick={() => {
                  onValueChange('');
                  state.close();
                  if (!alwaysExpanded) setExpanded(false);
                  requestAnimationFrame(() => (alwaysExpanded ? input.current : anchor.current?.querySelector('button'))?.focus());
                }}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <CrmTooltip text={label}>
            <CrmButton
              className="crm-toolbar-control crm-filter-trigger"
              onClick={event => {
                event.stopPropagation();
                setExpanded(true);
                if (columns) state.open('search', anchor.current);
                requestAnimationFrame(() => input.current?.focus());
              }}
            >
              <Search size={16} aria-hidden="true" />
              <span>Buscar</span>
            </CrmButton>
          </CrmTooltip>
        )}
      </div>
      <AnimatePresence>
        {open && columns && (
          <CrmPopover
            anchor={state.panel.anchor}
            onClose={state.close}
            width={288}
            family={family}
            label="Elegir columnas para buscar"
            className="crm-filter-surface crm-search-panel"
          >
            <h2 className="crm-search-heading">Elegir columnas para buscar</h2>
            <label className="crm-search-field">
              <Search size={16} aria-hidden="true" />
              <CrmInput
                aria-label="Buscar columna"
                placeholder="Buscar columna"
                value={columnQuery}
                onChange={event => setColumnQuery(event.target.value)}
              />
            </label>
            <label className="crm-search-all">
              <FigmaCheckbox
                checked={enabledValues(columns).length > 0 && enabledValues(columns).every(v => selectedColumns.includes(v))}
                indeterminate={selectedColumns.length > 0 && selectedColumns.length < enabledValues(columns).length}
                onChange={() => onColumnsChange(enabledValues(columns).every(v => selectedColumns.includes(v)) ? [] : enabledValues(columns))}
              />
              Todas las columnas
              <small>{selectedColumns.length} seleccionadas</small>
            </label>
            <p className="crm-caption">Columnas disponibles</p>
            <div className="crm-search-column-list">
              {searchFilterOptions(columns, columnQuery).map(column => (
                <label key={column.value} className={`crm-search-column ${selectedColumns.includes(column.value) ? 'is-active' : ''}`}>
                  <FigmaCheckbox
                    disabled={column.disabled}
                    checked={selectedColumns.includes(column.value)}
                    onChange={() => onColumnsChange(toggleFilterValue(selectedColumns, column.value))}
                  />
                  {column.label}
                </label>
              ))}
            </div>
          </CrmPopover>
        )}
      </AnimatePresence>
    </>
  );
}
