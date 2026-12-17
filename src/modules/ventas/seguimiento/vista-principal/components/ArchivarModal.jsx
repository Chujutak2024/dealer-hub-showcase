import { CrmButton } from '../../../../../core/ui/atoms/CrmButton.jsx';
import { CrmDialog } from '../../../../../core/ui/overlays/CrmDialog.jsx';

export function ArchivarModal({ isOpen, onClose, count = 0, onConfirm, busy = false }) {
  if (!isOpen) return null;
  return <CrmDialog title={`¿Archivar ${count} órdenes?`} onClose={onClose} busy={busy} width={480} closeIcon="f409_6178_imgFrame">
    <p className="crm-caption">Se ocultarán de Seguimiento. Sus datos se conservarán.</p>
    <div className="crm-dialog-actions"><CrmButton className="crm-archive-cancel" disabled={busy} onClick={onClose}>Cancelar</CrmButton><CrmButton primary disabled={busy || !count} onClick={onConfirm}>{busy ? 'Archivando…' : 'Archivar'}</CrmButton></div>
  </CrmDialog>;
}
