import { Check, CircleCheck, CircleDashed } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';

export function CrmFormProgressNav({ sections, activeId, onNavigate, disabled = false }) {
  return <nav className="crm-form-progress-nav" aria-label="Secciones del formulario">
    <h2>Tu registro</h2>
    <ol>{sections.map((section, index) => <li key={section.id}>
      <CrmButton className={`crm-form-step ${activeId === section.id ? 'is-current' : ''}`} disabled={disabled}
        aria-current={activeId === section.id ? 'step' : undefined} aria-controls={section.id}
        onClick={event => onNavigate(section.id, event.detail === 0)}>
        <span className={`crm-form-step-number ${section.complete ? 'is-complete' : ''}`} aria-hidden="true">{section.complete ? <Check size={14} /> : index + 1}</span>
        <span className="crm-form-step-copy"><strong>{section.label}</strong><small>{disabled ? 'Cargando…' : section.total ? `${section.completed} de ${section.total} completos` : section.complete ? 'Nota añadida · opcional' : 'Opcional'}</small></span>
      </CrmButton>
    </li>)}</ol>
    <p>Completa las secciones en el orden que prefieras.</p>
  </nav>;
}

export function CrmFormCompletion({ total, completed, missing, invalid, loading = false }) {
  const ready = !missing.length && !invalid.length;
  const Icon = ready ? CircleCheck : CircleDashed;
  return <div className="crm-form-completion" data-complete={ready && !loading} role="status" aria-live="polite" aria-atomic="true">
    <Icon size={20} aria-hidden="true" />
    <div><strong>{loading ? 'Preparando formulario…' : missing.length ? `Falta${missing.length === 1 ? '' : 'n'} ${missing.length} campo${missing.length === 1 ? '' : 's'} obligatorio${missing.length === 1 ? '' : 's'}` : invalid.length ? 'Revisa los datos ingresados' : 'Campos obligatorios completos'}</strong>
      {!loading && <span>{completed} de {total} completos{invalid.length > 0 ? ` · ${invalid.length} por corregir` : ''}</span>}
    </div>
  </div>;
}
