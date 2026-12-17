import { X } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmDialog } from '../overlays/CrmDialog.jsx';
import '../../theme/form-drawer.css';

export function CrmFormDrawer({ title, icon, width = 800, busy = false, nestedOpen = false, onClose, className = '', footer, children }) {
  return <CrmDialog title={title} drawer width={width} busy={busy} onClose={onClose}
    closeOnEscape={!nestedOpen} closeOnBackdrop={false} className="crm-form-drawer"
    header={<div className="crm-panel-heading">
      <h2>{icon}{title}</h2>
      <CrmButton className="crm-icon-button" aria-label="Cerrar formulario" disabled={busy || nestedOpen} onClick={onClose}>
        <X size={18} aria-hidden="true" />
      </CrmButton>
    </div>}>
    <div className="crm-form-drawer-scroll">
      <div className={`crm-form-drawer-form crm-form-guided ${className}`}>{children}</div>
    </div>
    {footer && <footer className="crm-form-drawer-footer crm-form-comfortable">{footer}</footer>}
  </CrmDialog>;
}
