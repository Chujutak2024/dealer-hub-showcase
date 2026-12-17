import { useState } from 'react';
import { Info, X } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmToneIcon } from '../atoms/CrmToneIcon.jsx';
import { CrmDialog } from './CrmDialog.jsx';
import { CrmPopover } from './CrmPopover.jsx';

export function CrmFormDialog({
  title,
  subtitle,
  icon,
  iconTone = 'info',
  iconStyle,
  iconClassName = '',
  notice,
  help,
  onClose,
  busy = false,
  width = 460,
  drawer = false,
  compact = false,
  actions,
  children,
  onSubmit,
  className = '',
}) {
  const [helpAnchor, setHelpAnchor] = useState(null);
  const helpInfo = typeof help === 'string' ? { title: 'Información', body: help } : help;
  const content = <>
    <div className="crm-form-dialog-body">{children}</div>
    {actions ? <div className="crm-form-dialog-actions">{actions}</div> : null}
  </>;
  return <CrmDialog className={`crm-form-dialog-overlay ${compact ? 'crm-form-dialog-compact ' : ''}${className}`.trim()} title={title} onClose={onClose} busy={busy} width={width} drawer={drawer} closeOnEscape={!helpAnchor} header={
    <header className="crm-form-dialog-header">
      <div className="crm-form-dialog-heading">
        {icon ? <CrmToneIcon tone={iconTone} shape="square" size="lg" className={`crm-form-dialog-icon ${iconClassName}`.trim()} style={iconStyle} aria-hidden="true">{icon}</CrmToneIcon> : null}
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      <div className="crm-form-dialog-header-actions">
        {helpInfo ? (
          <CrmButton
            className={`crm-icon-button crm-form-dialog-help-trigger${helpAnchor ? ' is-open' : ''}`}
            aria-label={helpInfo.title || 'Información'}
            aria-haspopup="dialog"
            aria-expanded={!!helpAnchor}
            title={helpInfo.title || 'Información'}
            disabled={busy}
            onClick={event => setHelpAnchor(current => (current ? null : event.currentTarget))}
          >
            <Info size={16} aria-hidden="true" />
          </CrmButton>
        ) : null}
        <CrmButton className="crm-icon-button crm-form-dialog-close" aria-label="Cerrar" disabled={busy} onClick={onClose}><X size={18} aria-hidden="true" /></CrmButton>
      </div>
    </header>
  }>
    {notice ? <p className="crm-form-dialog-notice" role="status"><Info size={16} aria-hidden="true" /><span>{notice}</span></p> : null}
    {onSubmit ? <form className="crm-form-dialog-form" onSubmit={onSubmit}>{content}</form> : content}
    {helpAnchor && helpInfo ? (
      <CrmPopover anchor={helpAnchor} onClose={() => setHelpAnchor(null)} label={helpInfo.title || 'Información'} width={316} align="end" className="crm-form-dialog-help-popover" focusOnOpen>
        {helpInfo.title ? <strong>{helpInfo.title}</strong> : null}
        <p>{helpInfo.body}</p>
      </CrmPopover>
    ) : null}
  </CrmDialog>;
}
