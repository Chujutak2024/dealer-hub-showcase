import { useState } from 'react';
import { Hash, Search, X } from 'lucide-react';
import { CrmInput } from '../fields/CrmFields.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import '../../theme/column-catalog.css';

const normalize = text => String(text).toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// The domain supplies its fields and availability; this catalogue knows no API or module.
export function CrmColumnCatalog({ groups, visibleColumns, onAdd, onClose, onReset, searchLabel = 'Buscar campo' }) {
  const [query, setQuery] = useState('');
  const available = groups.map(group => ({ ...group, columns:group.columns.filter(column =>
    !visibleColumns.includes(column.id) && normalize(column.label).includes(normalize(query))) }));
  function moveFocus(event) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')];
    const index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next]?.focus();
  }
  return <div className="crm-shared-column-catalog">
    <div className="crm-column-catalog-search"><label className="crm-search-field"><Search size={14} aria-hidden="true"/>
      <CrmInput type="search" placeholder="Buscar campo…" aria-label={searchLabel} value={query} onChange={event => setQuery(event.target.value)}/></label>
      <CrmButton className="crm-column-close" aria-label="Cerrar catálogo" onClick={onClose}><X size={14} aria-hidden="true"/></CrmButton></div>
    <div className="crm-column-catalog" onKeyDown={moveFocus}>{available.map(group => group.columns.length > 0 &&
      <section className="crm-column-category" key={group.label} aria-label={group.label}><h3>{group.label}</h3><div className="crm-column-catalog-grid">
        {group.columns.map(column => { const Icon = column.icon || Hash; return <CrmButton className="crm-column-option" key={column.id}
          disabled={column.disabled} title={column.title} onClick={() => onAdd(column.id)}>
          <span className="crm-catalog-icon" aria-hidden="true"><Icon size={14} strokeWidth={1.8}/></span><span>{column.label}{column.disabled && ' · Próximamente'}</span>
        </CrmButton>; })}
      </div></section>)}
      {!available.some(group => group.columns.length) && <p className="crm-column-empty" role="status">{query ? 'No encontramos ese campo.' : 'Todos los campos están visibles.'}</p>}
    </div>
    {onReset && <footer className="crm-column-catalog-footer"><CrmButton onClick={onReset}>Restablecer columnas y anchos</CrmButton></footer>}
  </div>;
}
