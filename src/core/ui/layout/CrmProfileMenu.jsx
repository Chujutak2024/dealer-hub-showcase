import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { CrmAvatar } from '../atoms/CrmAvatar.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmPopover } from '../overlays/CrmPopover.jsx';
import { CrmTooltip } from '../CrmTooltip.jsx';
import './profile-menu.css';

export function CrmProfileMenu({ name, imageSrc, role, onLogout }) {
  const [anchor, setAnchor] = useState(null);
  const close = () => setAnchor(null);
  const displayName = name || 'Usuario';

  return <div className="crm-rail-account">
    <CrmTooltip text={displayName}><button type="button" className="crm-rail-profile" aria-label={`Mi cuenta: ${displayName}`} aria-haspopup="dialog" aria-expanded={!!anchor} onClick={event=>setAnchor(anchor?null:event.currentTarget)}>
      <CrmAvatar name={displayName} imageSrc={imageSrc} className="crm-account-avatar" aria-hidden="true"/>
    </button></CrmTooltip>
    {anchor&&<CrmPopover anchor={anchor} onClose={close} placement="side" width={276} focusOnOpen label="Mi cuenta" className="crm-account-popover">
      <header className="crm-account-banner">
        <div className="crm-account-frame">
          <CrmAvatar name={displayName} imageSrc={imageSrc} className="crm-account-card-avatar" aria-hidden="true"/>
          <span className="crm-account-online-dot" aria-hidden="true"/>
        </div>
        <div className="crm-account-identity">
          <strong>{displayName}</strong>
          {role && <span className="crm-account-role">{role}</span>}
        </div>
      </header>
      {onLogout && (
        <div className="crm-account-actions">
          <CrmButton variant="ghost" className="crm-account-logout" onClick={()=>{close();onLogout();}}>
            <LogOut size={16} aria-hidden="true"/>
            Cerrar sesión
          </CrmButton>
        </div>
      )}
    </CrmPopover>}
  </div>;
}
