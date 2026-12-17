import { useCrmReducedMotion } from '../motion/useCrmReducedMotion.js';
import { useEffect, useRef } from 'react';
import { useIsPresent } from 'motion/react';
import { aside as MotionAside } from 'motion/react-m';
export function CrmSidebarPanel({ compact, onClose, children }) {
  const panel=useRef(null), isPresent=useIsPresent(), reduced=useCrmReducedMotion();
  useEffect(() => {
    if (!compact || !isPresent) return;
    panel.current?.querySelector('button')?.focus();
    const keyboard = event => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
      if (event.key === 'Tab') {
        const stops = [...panel.current.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]')].filter(node => node.getClientRects().length);
        const first = stops[0], last = stops.at(-1);
        if (!stops.length) return;
        if (event.shiftKey && (document.activeElement === first || !panel.current.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !panel.current.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [compact, isPresent, onClose]);

  return <MotionAside id="crm-sales-context" ref={panel} className="crm-sidebar crm-context-panel" role={compact?'dialog':undefined} aria-modal={compact&&isPresent?true:undefined} aria-label="Menú de Ventas" aria-hidden={!isPresent||undefined} inert={!isPresent} data-presence={isPresent?'open':'exiting'}
    initial={{opacity:reduced?1:0,transform:reduced?'none':'translateX(-8px)'}} animate={{opacity:1,transform:'translateX(0px)'}}
    exit={{opacity:0,transform:reduced?'none':'translateX(-8px)',transition:{duration:reduced?0:.12}}} transition={{duration:reduced?0:.2,ease:[.16,1,.3,1]}}>{children}</MotionAside>;
}
