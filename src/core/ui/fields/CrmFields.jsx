// Native semantics and caller-controlled data; domain validation stays in modules.
export function CrmInput({ className = '', compact = false, invalid, ...props }) { return <input className={(compact ? 'crm-input crm-input-compact ' : 'crm-input ')+className} aria-invalid={invalid||undefined} {...props}/>; }
/** @deprecated Solo para uso interno legacy. En módulos usar `CrmSelectFilter` o `CrmDropdown` (ver DESIGN.md). */
export function CrmNativeSelect({ className = '', invalid, children, ...props }) { return <select className={'crm-native-select '+className} aria-invalid={invalid||undefined} {...props}>{children}</select>; }
export function CrmTextarea({ className = '', invalid, ...props }) { return <textarea className={'crm-textarea '+className} aria-invalid={invalid||undefined} {...props}/>; }
export function CrmSearchField({ label = 'Buscar', icon, className = '', ...props }) { return <label className={'crm-search-field '+className}>{icon}<CrmInput type="search" aria-label={label} {...props}/></label>; }
/** @deprecated Prohibido en código nuevo de módulos (`check:ui`). Usar `CrmSelectFilter` o `CrmDropdown`. */
export function CrmSelect({ label, children, ...props }) { return <label className="crm-field">{label&&<span>{label}</span>}<span className="crm-select"><CrmNativeSelect aria-label={label} {...props}>{children}</CrmNativeSelect></span></label>; }

export function CrmReadOnlyField({ label, value, children, className = '' }) {
  return <dl className={className}>
    <dt>{label}</dt>
    <dd className="m-0 text-[var(--crm-ink)]">{children ?? (value === '' || value == null ? '—' : value)}</dd>
  </dl>;
}
