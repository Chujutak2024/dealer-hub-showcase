import { useReducedMotion } from 'motion/react';
export function useCrmReducedMotion() {
  const reduced=useReducedMotion();
  return reduced || (typeof document!=='undefined' && document.activeElement?.matches(':focus-visible'));
}
