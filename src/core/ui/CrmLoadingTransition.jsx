import { AnimatePresence, useIsPresent, useReducedMotion } from 'motion/react';
import { div as MotionDiv } from 'motion/react-m';
import { CrmMotion } from './CrmMotion.jsx';

function Layer({ children, kind }) {
  const present = useIsPresent(), reduced = useReducedMotion();
  return <MotionDiv className="crm-loading-layer" data-loading-layer={kind}
    initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }}
    exit={{ opacity: reduced ? 1 : 0, transition: { duration: reduced ? 0 : .08 } }}
    transition={{ duration: reduced ? 0 : .12, ease: [.22, 1, .36, 1] }}
    inert={!present} aria-hidden={!present || undefined}>{children}</MotionDiv>;
}

// Shared grid area keeps both layers in place during the crossfade, without a blank frame.
export function CrmLoadingTransition({ loading, skeleton, children, className = '' }) {
  return <div className={`crm-loading-transition ${className}`} aria-busy={loading}>
    <CrmMotion><AnimatePresence initial={false} mode="sync">
      <Layer key={loading ? 'loading' : 'content'} kind={loading ? 'loading' : 'content'}>{loading ? <div className="crm-loading-placeholder">{skeleton}</div> : children}</Layer>
    </AnimatePresence></CrmMotion>
  </div>;
}
