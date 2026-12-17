export function CrmButton({ primary = false, variant = primary ? 'primary' : 'secondary', size = 'default', busy = false, disabled, className = '', children, ...props }) {
  return <button type="button" className={'crm-button crm-button-'+variant+' crm-button-'+size+' inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed '+className} disabled={disabled||busy} aria-busy={busy||undefined} {...props}>{busy&&<span className="crm-button-spinner" aria-hidden="true"/>}{children}</button>;
}
