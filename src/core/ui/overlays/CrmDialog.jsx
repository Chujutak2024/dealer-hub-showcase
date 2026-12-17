import {lockDialogScroll} from './dialogScrollLock.js';
import { useCrmReducedMotion } from '../motion/useCrmReducedMotion.js';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useIsPresent } from 'motion/react';
import { div as MotionDiv, section as MotionSection } from 'motion/react-m';
import { CrmMotion } from '../CrmMotion.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { FigmaIcon } from '../FigmaIcon.jsx';
export function CrmDialog({ title, onClose, busy = false, width = 560, children, closeIcon = 'f346_4787_imgFrame', drawer = false, header, className = '', closeOnEscape = true, closeOnBackdrop = true }) {
  const ref = useRef(null);
  const isPresent = useIsPresent();
  const reducedMotion = useCrmReducedMotion();
  const transition = { duration: reducedMotion ? 0 : 0.16, ease: [0.16, 1, 0.3, 1] };
  useEffect(() => {
    const previous = document.activeElement;
    const unlockScroll = lockDialogScroll(document.body);
    ref.current?.focus();
    return () => { unlockScroll(); if (previous?.isConnected) previous.focus(); };
  }, []);
  useEffect(() => {
    const keydown = event => {
      if (!isPresent) return;
      if (document.activeElement?.closest('[aria-modal="true"]') !== ref.current) return;
      if (event.key === 'Escape' && closeOnEscape && !busy) onClose();
      if (event.key === 'Tab') {
        const nodes = [...ref.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')].filter(node => node.getClientRects().length);
        if (!nodes.length) { event.preventDefault(); return; }
        if (event.shiftKey && (document.activeElement === nodes[0] || document.activeElement === ref.current)) { event.preventDefault(); nodes.at(-1).focus(); }
        else if (!event.shiftKey && (document.activeElement === nodes.at(-1) || document.activeElement === ref.current)) { event.preventDefault(); nodes[0].focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [onClose, busy, closeOnEscape, isPresent]);
  return createPortal(<CrmMotion><MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition} inert={!isPresent} className={`crm-dialog-backdrop ${drawer ? 'crm-drawer-backdrop' : ''} ${className}`} onMouseDown={event => { if (isPresent && event.target === event.currentTarget && closeOnBackdrop && !busy) onClose(); }}>
    <MotionSection initial={{transform:reducedMotion?'none':drawer?'translateX(12px)':'translateY(6px)'}} animate={{transform:'translate(0px,0px)'}} exit={{transform:reducedMotion?'none':drawer?'translateX(8px)':'translateY(4px)'}} transition={transition} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} aria-busy={busy} aria-hidden={!isPresent || undefined} inert={!isPresent} className={`crm-dialog ${drawer ? 'crm-drawer' : ''}`} style={{ width }}>
      {header !== undefined ? header : <div className="crm-panel-heading"><h2>{title}</h2><CrmButton aria-label="Cerrar" className="crm-icon-button" disabled={busy} onClick={onClose}><FigmaIcon name={closeIcon} /></CrmButton></div>}
      {children}
    </MotionSection>
  </MotionDiv></CrmMotion>, document.body);
}
