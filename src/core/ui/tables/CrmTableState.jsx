import { FigmaIcon } from '../FigmaIcon.jsx';
import '../../theme/table-states.css';

// Shared with Sales: modules supply copy/actions, never a second empty-state design.
export function CrmTableState({ kind = 'empty', title, children, actions, icon, contained = false }) {
  const error = kind === 'error';
  const state = <div className={`crm-table-state crm-table-state-${kind}`} role={error ? 'alert' : 'status'}>
    <span className="crm-table-state-icon"><FigmaIcon name={icon || (error ? 'f371_17479_imgFrame' : kind === 'search' ? 'f371_17460_imgSearch' : 'f371_17427_imgCalendar')} /></span>
    <h2>{title}</h2>
    <p>{children}</p>
    {actions && <div className="crm-table-state-actions">{actions}</div>}
  </div>;
  return contained ? <div className="crm-table-state-panel">{state}</div> : state;
}
