import { CrmButton } from '../atoms/CrmButton.jsx';

export function CrmFormPage({ breadcrumb, backLabel, backIcon, onBack, children, className = '' }) {
  return <div className={`crm-form-page ${className}`}><header className="crm-form-header"><span>{breadcrumb}</span><CrmButton onClick={onBack}>{backIcon}{backLabel}</CrmButton></header>{children}</div>;
}

export function CrmFormIntro({ title, description, icon, action, children }) {
  return <section className="crm-form-section crm-form-intro"><div className="crm-form-intro-row"><span className="crm-form-icon">{icon}</span><div><h1>{title}</h1><p>{description}</p></div>{action}</div>{children}</section>;
}

export function CrmFormSectionHeading({ title, description, icon, iconSurface = false }) {
  return <div className="crm-form-section-heading">{iconSurface && icon ? <span className="crm-form-section-icon" aria-hidden="true">{icon}</span> : icon}<div><h2>{title}</h2>{description && <p>{description}</p>}</div></div>;
}

export function CrmFormFieldLabel({ label, required = false, icon }) {
  return <span className="crm-form-field-label">{icon && <span className="crm-form-field-label-icon" aria-hidden="true">{icon}</span>}<span>{label}{required && <em> *</em>}</span></span>;
}

export function CrmFormSection({ title, description, icon, children }) {
  return <section className="crm-form-section"><CrmFormSectionHeading title={title} description={description} icon={icon} />{children}</section>;
}

export function CrmFormField({ id, label, required, error, hint, children, className = '' }) {
  return <div className={`crm-form-field ${error ? 'has-error' : ''} ${className}`}><label htmlFor={id}>{label}{required && <em> *</em>}</label>{children}{hint && <small className="crm-form-hint" id={`${id}-hint`}>{hint}</small>}{error && <small className="crm-form-error" id={`${id}-error`}>{error}</small>}</div>;
}
