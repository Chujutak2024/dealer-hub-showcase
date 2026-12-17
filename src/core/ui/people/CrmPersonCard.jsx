import { CrmAvatar } from '../atoms/CrmAvatar.jsx';

// Display only supplied metadata; actions remain in the accessible context menu.
export function CrmPersonCard({ name, initials, imageSrc, detail, role, status }) {
  return <span className="crm-person-card">
    <CrmAvatar className="crm-cell-avatar" name={name} imageSrc={imageSrc} aria-hidden="true">{initials}</CrmAvatar>
    <span className="crm-person-card-content"><strong>{name}</strong>
      {(role || detail) && <span className="crm-person-card-detail">{[role, detail].filter(Boolean).join(' · ')}</span>}
      {status && <span className="crm-person-card-status">{status}</span>}
    </span>
  </span>;
}
