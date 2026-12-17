import { LazyMotion } from 'motion/react';
let features;
const loadFeatures = () => features ??= import('./crmMotionFeatures.js').then(module=>module.default);
export function CrmMotion({ children }) { return <LazyMotion features={loadFeatures} strict>{children}</LazyMotion>; }
export function CrmMotionButton({ children, whileHover: _hover, whileTap: _tap, whileFocus: _focus, transition: _transition, animate, initial: _initial, exit: _exit, layout: _layout, style, ...props }) {
  const visual = Object.fromEntries(Object.entries(animate || {}).filter(([key])=>['backgroundColor','color','borderColor','opacity','boxShadow'].includes(key)));
  return <button {...props} style={{...visual,...style}} data-motion-control="true">{children}</button>;
}
