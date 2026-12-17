import { useDetailNavigation } from '../../../../../app/useDetailNavigation.js';
import { usePersonDisplay } from '../../../../../core/context/personDisplayContext.js';
import { ChartNoAxesColumnIncreasing, UserRound } from 'lucide-react';
import { useState } from 'react';
import { ClipboardPaste, Copy, Filter, CircleX } from 'lucide-react';
import { CrmPopover } from '../../../../../core/ui/overlays/CrmPopover.jsx';
import { CrmPersonCard } from '../../../../../core/ui/people/CrmPersonCard.jsx';
import { cellCapabilities, clipboardCellValue, pastedCellPatch } from '../domain/cellActions.js';
import { valorColumna } from '../../../domain/seguimientoModel.js';

export function SeguimientoCellMenu({ anchor, column, venta, planes, saving, error, onClose, onSave, onFilter, onNotice, period }) {
  const { openDetail } = useDetailNavigation('advisor');
  const { display, setDisplay } = usePersonDisplay();
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const capabilities = cellCapabilities(column.id);
  const run = async action => {
    if (busy || saving) return;
    setActionError(''); setBusy(true);
    try { await action(); } catch (failure) { setActionError(failure.message || 'No se pudo completar la acción.'); }
    finally { setBusy(false); }
  };
  const actions = [
    ...(column.id === 'asesor' ? [
      { Icon: ChartNoAxesColumnIncreasing, label: 'Rendimiento', disabled: !venta.asesorId, action: () => { onClose(); openDetail('advisor', {id:venta.asesorId}, {source:'live', ...(period ? {mes:period} : {})}); } },
      { Icon: UserRound, label: display === 'avatar' ? 'Mostrar nombre' : 'Mostrar avatar', action: () => { setDisplay(display === 'avatar' ? 'name' : 'avatar'); onClose(); } },
    ] : []),
    { Icon: Copy, label: 'Copiar celda', action: () => run(async () => {
      try { await navigator.clipboard.writeText(clipboardCellValue(venta, column.id)); }
      catch { throw new Error('No se pudo copiar al portapapeles.'); }
      onClose(); onNotice({ type: 'success', title: 'Celda copiada', description: column.label });
    }) },
    { Icon: ClipboardPaste, label: 'Pegar', disabled: !capabilities.paste || !navigator.clipboard?.readText, action: () => run(async () => {
      let value;
      try { value = await navigator.clipboard.readText(); } catch { throw new Error('No se pudo leer el portapapeles.'); }
      const patch = pastedCellPatch(column.id, value, planes);
      if (await onSave(patch)) onNotice({ type: 'success', title: 'Valor pegado', description: column.label });
    }) },
    { Icon: Filter, label: 'Filtrar por valor', action: () => { onFilter(column.id, [valorColumna(venta, column.id)]); onClose(); } },
    { Icon: CircleX, label: 'Borrar valores', disabled: !capabilities.clear || !valorColumna(venta, column.id), action: () => run(async () => {
      if (await onSave({ comentario: '' })) onNotice({ type: 'success', title: 'Valor borrado', description: column.label });
    }) },
  ];
  return <CrmPopover anchor={anchor} onClose={busy || saving ? () => {} : onClose} width={236} placement="side" focusOnOpen label={'Acciones de celda: ' + column.label} className="crm-column-panel crm-cell-menu" family="cell-menu">
    {column.id === 'asesor' && <div className="crm-person-menu-heading"><CrmPersonCard name={venta.asesorNombre || 'Sin asesor'} detail={venta.asesorEquipo} role="Asesor" /></div>}
    <div className="crm-cell-actions" onKeyDown={event => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')], index = buttons.indexOf(document.activeElement);
      if (index < 0) return;
      event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length; buttons[next]?.focus();
    }}>{actions.map(item => { const { Icon, label, action, disabled } = item; return <button type="button" className="crm-column-option" key={label} onClick={action} disabled={Boolean(disabled || busy || saving)}><Icon size={15} strokeWidth={1.7} aria-hidden="true" /><span>{label}</span></button>; })}</div>
    {(actionError || error) && <p className="crm-cell-menu-error" role="alert">{actionError || error}</p>}
  </CrmPopover>;
}
