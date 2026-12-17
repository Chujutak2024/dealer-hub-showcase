import { FigmaIcon } from '../FigmaIcon.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { useTimedDismiss } from './useTimedDismiss.js';

export function CrmNotice({ notice, onClose }) {
  const timerEvents=useTimedDismiss(notice,notice?.type==='success'?4000:0,onClose);
  if (!notice) return null;
  const loading = notice.type === 'loading', error = notice.type === 'error';
  const icon = loading ? 'f413_6328_imgFrame1' : error ? 'f413_6862_imgFrame1' : 'f413_5810_imgFrame1';
  return <div role={error ? 'alert' : 'status'} className="crm-followup-notice" {...timerEvents}>
    <FigmaIcon name={icon} className={loading ? 'crm-spinner' : ''} />
    <div><strong>{notice.title}</strong><p>{notice.description}</p></div>
    {notice.action && <CrmButton onClick={notice.action}>Reintentar</CrmButton>}
    <CrmButton className="crm-icon-button" aria-label="Cerrar aviso" onClick={onClose}><FigmaIcon name="f413_5810_imgFrame" /></CrmButton>
  </div>;
}
