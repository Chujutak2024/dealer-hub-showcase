import { CrmDeliveryLoader } from '../ui/feedback/CrmDeliveryLoader.jsx';
import './admin-session.css';

export function SessionLoading({ label = 'Cargando…', description }) {
  return <main className="crm-session-loading" aria-busy="true"><CrmDeliveryLoader label={label} description={description}/></main>;
}
