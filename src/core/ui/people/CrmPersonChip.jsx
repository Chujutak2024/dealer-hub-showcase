import { useState } from 'react';
import { ChartNoAxesColumnIncreasing, Copy, Filter, ClipboardPaste, CircleX, UserRound } from 'lucide-react';
import { usePersonDisplay } from '../../context/personDisplayContext.js';
import { CrmAvatar } from '../atoms/CrmAvatar.jsx';
import { CrmPersonCard } from './CrmPersonCard.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmTooltip } from '../CrmTooltip.jsx';
import { CrmPopover } from '../overlays/CrmPopover.jsx';
import { COLUMN_PRESETS } from '../tables/columnPresentation.js';
import { personNickname } from './personNickname.js';

export function CrmPersonDisplayControl() {
  const { display, setDisplay } = usePersonDisplay();
  return <CrmButton className="crm-person-display-control" onClick={() => setDisplay(display === 'avatar' ? 'name' : 'avatar')} aria-label={display === 'avatar' ? 'Mostrar nombres' : 'Mostrar avatares'}><UserRound size={15} aria-hidden="true" />{display === 'avatar' ? 'Mostrar nombres' : 'Mostrar avatares'}</CrmButton>;
}
export function CrmPersonColumn() {
  const { display } = usePersonDisplay();
  return <col className={`crm-person-column is-${display}`} style={{ width:COLUMN_PRESETS[display === 'avatar' ? 'avatar' : 'personName'].default }} />;
}
export function CrmPersonChip({ name, nickname, showNickname = nickname != null, initials, imageSrc, detail, role, status, onPerformance, onFilter, onSelect, selected, externalMenu = false, displayMode, className = '' }) {
  const { display, setDisplay } = usePersonDisplay();
  const cellDisplay = displayMode || display;
  const label = cellDisplay === 'avatar' && showNickname ? personNickname(name, nickname) : '';
  const [anchor, setAnchor] = useState(null), [error, setError] = useState('');
  const open = event => {
    if (externalMenu) return;
    event.preventDefault(); event.stopPropagation(); setError(''); setAnchor(event.currentTarget);
  };
  const preview = <CrmPersonCard name={name} initials={initials} imageSrc={imageSrc} detail={detail} role={role} status={status} />;
  if (!name || name === '—') return <span>—</span>;
  return <><CrmTooltip text={preview} className="crm-advisor-tooltip crm-person-tooltip" showOnClick={!anchor && !onSelect}><button type="button" className={`crm-person-chip ${cellDisplay === 'name' ? 'is-name' : label ? 'has-nickname' : ''} ${className}`} aria-label={`${onSelect ? 'Seleccionar' : 'Consultar'} ${label && label !== name ? `${label} (${name})` : name}`} onClick={onSelect} aria-pressed={selected} onContextMenu={open} onKeyDown={event => { if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) open(event); }}>
    {cellDisplay === 'avatar' ? <><CrmAvatar name={name} imageSrc={imageSrc} className="crm-cell-avatar" aria-hidden="true">{initials}</CrmAvatar>{label && <span className="crm-person-nickname">{label}</span>}</> : <span>{name}</span>}
  </button></CrmTooltip>{anchor && <CrmPopover anchor={anchor} onClose={() => setAnchor(null)} width={280} placement="side" focusOnOpen family={anchor.closest('[data-overlay-family]')?.dataset.overlayFamily || 'person-menu'} className={'crm-column-panel crm-cell-menu' + (anchor.closest('[aria-modal="true"]') ? ' crm-person-menu-in-dialog' : '')} label={`Acciones de ${name}`}>
    <div className="crm-person-menu-heading">{preview}</div>
    <div className="crm-cell-actions" onKeyDown={event => {
      if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
      const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')], index = buttons.indexOf(document.activeElement);
      event.preventDefault(); buttons[event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    }}>
      <button className="crm-column-option" type="button" onClick={async () => { try { await navigator.clipboard.writeText(name); setAnchor(null); } catch { setError('No se pudo copiar el nombre.'); } }}><Copy size={15} aria-hidden="true" />Copiar celda</button>
      <button className="crm-column-option" type="button" disabled><ClipboardPaste size={15} aria-hidden="true" />Pegar</button>
      <button className="crm-column-option" type="button" disabled={!onFilter} onClick={() => { setAnchor(null); onFilter?.(); }}><Filter size={15} aria-hidden="true" />Filtrar por valor</button>
      <button className="crm-column-option" type="button" disabled><CircleX size={15} aria-hidden="true" />Borrar valores</button>
      <button className="crm-column-option" type="button" disabled={!onPerformance} onClick={() => { setAnchor(null); onPerformance?.(); }}><ChartNoAxesColumnIncreasing size={15} aria-hidden="true" />Rendimiento</button>
      <button className="crm-column-option" type="button" onClick={() => { setDisplay(display === 'avatar' ? 'name' : 'avatar'); setAnchor(null); }}><UserRound size={15} aria-hidden="true" />{display === 'avatar' ? 'Mostrar nombre' : 'Mostrar avatar'}</button>
    </div>{error && <p role="alert" className="crm-cell-menu-error">{error}</p>}
  </CrmPopover>}</>;
}
