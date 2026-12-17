import { Link } from 'react-router-dom';
export function CrmFeedback({ title, children, action, to, actionLabel = 'Volver a Ventas', error = false }) {
  return <section className="crm-feedback rounded-lg border border-crm-border bg-crm-surface p-6" aria-label={title}>
    <h2>{title}</h2><div role={error ? 'alert' : 'status'}>{children}</div>
    {action || (to && <Link className="crm-btn" to={to}>{actionLabel}</Link>)}
  </section>;
}
