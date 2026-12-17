import { useState } from 'react';
import { CrmButton } from '../../../../core/ui/atoms/CrmButton.jsx';
import { CrmDialog } from '../../../../core/ui/overlays/CrmDialog.jsx';
import { FigmaCheckbox } from '../../../../core/ui/FigmaCheckbox.jsx';

export function ExportOrdersModal({ isOpen, onClose, count = 0, onExport, busy = false }) {
  const [comentarios, setComentarios] = useState(true);
  if (!isOpen) return null;
  return <CrmDialog title="Exportar a Excel" onClose={onClose} busy={busy}>
    <p className="crm-export-count">{count} órdenes seleccionadas</p>
    <div className="crm-export-options"><strong>¿Qué incluir?</strong>
      <label className="crm-checkbox-label"><FigmaCheckbox icon="f346_4787_imgFrame1" checked={comentarios} onChange={e => setComentarios(e.target.checked)} /><span>Incluir comentarios completos</span></label>
      <p className="crm-caption">El comentario se incluye completo, aunque aparezca<br className="crm-desktop-break" /> recortado en la tabla.</p>
    </div>
    <p className="crm-export-summary">El archivo contendrá las {count} órdenes marcadas y las columnas de la tabla. También se incluyen las órdenes seleccionadas en otras páginas.</p>
    <div className="crm-dialog-actions"><CrmButton onClick={onClose} disabled={busy}>Cancelar</CrmButton><CrmButton primary disabled={busy || !count} onClick={() => onExport(comentarios)}>{busy ? 'Preparando…' : `Exportar ${count} órdenes`}</CrmButton></div>
  </CrmDialog>;
}
