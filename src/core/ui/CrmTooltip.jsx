import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { div as MotionDiv } from 'motion/react-m';
import { CrmMotion } from './CrmMotion.jsx';

let lastTooltipOpen = 0;
export function CrmTooltip({ text, children, className = '', showOnClick = false, onlyIfTruncated = false }) {
  const id = useId(), timer = useRef(null), panel = useRef(null);
  const [anchor, setAnchor] = useState(null);
  const reduced = useReducedMotion();
  const close = useCallback(() => { clearTimeout(timer.current); if (anchor) lastTooltipOpen=Date.now(); setAnchor(null); }, [anchor]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (!anchor || !panel.current) return;
    const fit = () => {
      const r = anchor.getBoundingClientRect(), tip = panel.current;
      const left = Math.max(8, Math.min(r.left + r.width / 2 - tip.offsetWidth / 2, innerWidth - tip.offsetWidth - 8));
      tip.style.left = `${left}px`;
      tip.style.top = `${r.top > tip.offsetHeight + 12 ? r.top - tip.offsetHeight - 8 : r.bottom + 8}px`;
    };
    fit();
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, [anchor, close]);
  const open = (event, delay) => {
    clearTimeout(timer.current);
    const target = event.target.closest('button') || event.target;
    if (onlyIfTruncated && target.scrollWidth <= target.clientWidth && target.scrollHeight <= target.clientHeight) return;
    timer.current = setTimeout(() => { lastTooltipOpen = Date.now(); setAnchor(target); }, delay && Date.now()-lastTooltipOpen<700 ? 0 : delay);
  };
  return <><div className="crm-tooltip-anchor"
    onPointerEnter={e => { if (e.pointerType === 'mouse') open(e, 350); }} onPointerLeave={close} onPointerDown={close}
    onClick={e => { if (showOnClick) { if (anchor) close(); else open(e, 0); } }}
    onFocus={e => { if (e.target.matches(':focus-visible')) open(e, 0); }} onBlur={close} onKeyDown={e => { if (e.key === 'Escape') close(); }}>
    {cloneElement(children, { title: undefined, 'aria-describedby': anchor ? [children.props['aria-describedby'], id].filter(Boolean).join(' ') : children.props['aria-describedby'] })}
  </div>{createPortal(<CrmMotion><AnimatePresence>{anchor && <MotionDiv ref={panel} id={id} role="tooltip" className={`crm-context-tooltip ${className}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.1 }}>{text}</MotionDiv>}</AnimatePresence></CrmMotion>, document.body)}</>;
}
