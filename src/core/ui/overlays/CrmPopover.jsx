import { useCrmReducedMotion } from '../motion/useCrmReducedMotion.js';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useIsPresent } from 'motion/react';
import { section as MotionSection } from 'motion/react-m';
import { CrmMotion } from '../CrmMotion.jsx';
export function CrmPopover({ anchor, onClose, width = 300, className = '', children, label, placement = 'bottom', align = 'start', family, gap = 6, focusOnOpen = false, arrow = false, onKeyDown, onPointerEnter, onPointerLeave }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  useLayoutEffect(() => { closeRef.current = onClose; }, [onClose]);
  const isPresent = useIsPresent();
  const reducedMotion = useCrmReducedMotion();
  const offset = !reducedMotion && placement === 'bottom' ? 4 : 0;
  useLayoutEffect(() => {
    if (!isPresent) return;
    const panel = ref.current;
    const fit = () => {
      if (!anchor.isConnected) { closeRef.current(); return; }
      const lateral = placement === 'left' || placement === 'side';
      const anchorRect = anchor.getBoundingClientRect();
      const rect = (lateral ? anchor.closest('.crm-popover') || anchor : anchor).getBoundingClientRect();
      const opensRight = placement === 'side' && rect.right + panel.offsetWidth + gap <= window.innerWidth - 12;
      const preferredLeft = lateral ? (opensRight ? rect.right + gap : rect.left - panel.offsetWidth - gap) : (arrow || align === 'center') ? rect.left + rect.width / 2 - panel.offsetWidth / 2 : align === 'end' ? rect.right - panel.offsetWidth : rect.left;
      const left = Math.max(12, Math.min(preferredLeft, window.innerWidth - panel.offsetWidth - 12));
      const bottomPadding = !reducedMotion && !lateral ? 16 : 12;
      const above = arrow && !lateral && anchorRect.bottom + gap + panel.offsetHeight > window.innerHeight - bottomPadding && anchorRect.top - panel.offsetHeight - gap >= 12;
      const top = Math.max(12, Math.min(lateral ? anchorRect.top : above ? anchorRect.top - panel.offsetHeight - gap : anchorRect.bottom + gap, window.innerHeight - panel.offsetHeight - bottomPadding));
      panel.style.transformOrigin = (lateral ? (opensRight ? 'left' : 'right') : 'center') + ' ' + (above ? 'bottom' : 'top');
      panel.dataset.side = lateral ? (opensRight ? 'right' : 'left') : above ? 'top' : 'bottom';
      if (arrow) panel.style.setProperty('--crm-arrow-left', Math.max(12, Math.min(anchorRect.left + anchorRect.width / 2 - left, panel.offsetWidth - 12)) + 'px');
      panel.style.left = left + 'px';
      panel.style.top = top + 'px';
    };
    fit();
    // A dropdown belongs to its field, not to a hidden position outside the scroll area.
    const scroll = event => {
      if (event.target instanceof Element && event.target.contains(anchor) && event.target !== document.body && event.target !== document.documentElement) {
        closeRef.current();
      } else fit();
    };
    const observer = new ResizeObserver(fit);
    observer.observe(panel);
    window.addEventListener('resize', fit);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('crm-popover-position', fit);
    return () => { observer.disconnect(); window.removeEventListener('resize', fit); window.removeEventListener('scroll', scroll, true); window.removeEventListener('crm-popover-position', fit); };
  }, [anchor, width, placement, align, gap, isPresent, reducedMotion, arrow]);
  useEffect(() => {
    if (isPresent && focusOnOpen) (ref.current?.querySelector('[aria-selected="true"]') || ref.current?.querySelector('input:not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)'))?.focus();
  }, [focusOnOpen, isPresent]);
  useEffect(() => {
    if (!isPresent) return;
    const outside = event => {
      if (family && event.target.closest('[data-overlay-family]')?.dataset.overlayFamily === family) return;
      if (!ref.current?.contains(event.target) && !anchor.contains(event.target)) onClose();
    };
    const keyboard = event => {
      if (family) {
        const panels = [...document.querySelectorAll('[data-overlay-family]')].filter(panel => panel.dataset.overlayFamily === family && panel.dataset.presence !== 'exiting');
        if (panels.at(-1) !== ref.current) return;
      }
      if (event.key === 'Escape') { event.stopPropagation(); onClose(); anchor.focus(); }
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', keyboard);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', keyboard); };
  }, [anchor, onClose, family, isPresent]);
  const animation = {
    initial: { opacity: 0, transform: `translateY(${offset}px)` },
    animate: { opacity: 1, transform: 'translateY(0px)' },
    exit: { opacity: 0, transform: `translateY(${offset / 2}px)`, transition: { duration: reducedMotion ? 0 : 0.1 } },
    transition: { duration: reducedMotion ? 0 : 0.15, ease: [0.16, 1, 0.3, 1] },
    onAnimationComplete: () => {
      if (isPresent && ref.current) {
        ref.current.dataset.motionState = 'entered';
        window.dispatchEvent(new Event('crm-popover-position'));
      }
    },
  };
  const content = <MotionSection ref={ref} {...animation} data-overlay-family={family} data-presence={isPresent ? 'open' : 'exiting'} data-motion-state={isPresent ? 'entering' : 'exiting'}
    role="dialog" aria-label={label} aria-hidden={!isPresent || undefined} inert={!isPresent} onKeyDown={isPresent ? onKeyDown : undefined} onPointerEnter={isPresent ? onPointerEnter : undefined} onPointerLeave={isPresent ? onPointerLeave : undefined}
    className={`crm-popover ${arrow ? 'crm-cell-popover' : ''} ${className}`} style={{ width, maxHeight: 'calc(100dvh - 32px)', pointerEvents: isPresent ? undefined : 'none' }}>{children}</MotionSection>;
  return createPortal(<CrmMotion>{content}</CrmMotion>, document.body);
}
