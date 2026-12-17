import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CrmInput } from '../fields/CrmFields.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmPopover } from '../overlays/CrmPopover.jsx';
import { CrmTooltip } from '../CrmTooltip.jsx';

export function CrmColumnResizeHandle({ label, width, bounds, onChange, onStart = () => {}, onEnd = () => {} }) {
  const drag = useRef(null), frame = useRef(null), suppressClick = useRef(false), pointerType = useRef('');
  const [anchor, setAnchor] = useState(null);
  const clamp = value => Math.round(Math.max(bounds.min, Math.min(bounds.max, value)));
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const reset = () => { setAnchor(null); onChange(bounds.default); };
  const finish = event => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    cancelAnimationFrame(frame.current);
    // A plain click must not overwrite a just-reset width or a newer render's value.
    if (current.moved) onChange(clamp(current.width + event.clientX - current.x));
    suppressClick.current = current.moved;
    drag.current = null;
    onEnd();
  };
  return <>
    <CrmTooltip text="Arrastra para ajustar · doble clic restablece · clic derecho o Enter para opciones"><button type="button" role="separator" aria-orientation="vertical" aria-label={`Ajustar ancho de ${label}`} aria-valuemin={bounds.min} aria-valuemax={bounds.max} aria-valuenow={width}
      className="crm-column-resizer" onPointerDown={event => {
        if (event.button !== 0) return;
        event.preventDefault(); event.stopPropagation();
        event.currentTarget.focus({ preventScroll:true }); event.currentTarget.setPointerCapture(event.pointerId);
        pointerType.current = event.pointerType;
        drag.current = { x:event.clientX, width, pointerId:event.pointerId, moved:false };
        suppressClick.current = false; onStart(event.currentTarget);
      }} onPointerMove={event => {
        const current = drag.current;
        if (!current || current.pointerId !== event.pointerId) return;
        const delta = event.clientX - current.x;
        if (Math.abs(delta) > 3) current.moved = true;
        if (!current.moved) return;
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => onChange(clamp(current.width + delta)));
      }} onPointerUp={finish} onPointerCancel={() => {
        cancelAnimationFrame(frame.current); drag.current = null; suppressClick.current = true; onEnd();
      }} onClick={event => {
        event.stopPropagation();
        if (suppressClick.current) { suppressClick.current = false; return; }
        // Mouse clicks leave the separator in place for the second click; no timer required.
        if (event.detail === 0 || pointerType.current === 'touch') setAnchor(event.currentTarget);
      }} onDoubleClick={event => {
        event.preventDefault(); event.stopPropagation(); reset();
      }} onContextMenu={event => {
        event.preventDefault(); event.stopPropagation(); setAnchor(event.currentTarget);
      }} onKeyDown={event => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
          event.preventDefault(); event.stopPropagation();
          onChange(clamp(event.key === 'Home' ? bounds.min : event.key === 'End' ? bounds.max : width + (event.key === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? 32 : 16)));
        } else if (['Enter', ' ', 'ContextMenu'].includes(event.key) || (event.shiftKey && event.key === 'F10')) {
          event.preventDefault(); event.stopPropagation(); setAnchor(event.currentTarget);
        }
      }} /></CrmTooltip>
    <AnimatePresence>{anchor && <CrmPopover anchor={anchor} onClose={() => setAnchor(null)} width={240} label={`Ancho de ${label}`} className="crm-width-panel" focusOnOpen>
      <label className="crm-field"><span>Ancho de {label}: {width} px</span><CrmInput type="range" aria-label={`Ancho de ${label}`} min={bounds.min} max={bounds.max} value={width} onChange={event => onChange(clamp(Number(event.target.value)))} /></label>
      <div className="crm-width-actions"><CrmButton onClick={() => onChange(bounds.default)}>Restablecer</CrmButton><CrmButton primary onClick={() => { setAnchor(null); anchor.focus({ preventScroll:true }); }}>Listo</CrmButton></div>
      <small className="crm-caption">Doble clic en el separador para restablecer. Flechas para ajustar.</small>
    </CrmPopover>}</AnimatePresence>
  </>;
}
