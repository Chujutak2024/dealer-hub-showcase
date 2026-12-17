import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Timer belongs to the notice identity. Reading, focusing or hiding the page pauses it.
export function useTimedDismiss(identity, duration, onDismiss) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const remaining = useRef(duration);
  const dismiss = useRef(onDismiss);
  useLayoutEffect(() => { dismiss.current = onDismiss; }, [onDismiss]);
  useEffect(() => { remaining.current = duration; }, [identity, duration]);
  useEffect(() => {
    const change = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  useEffect(() => {
    if (!identity || duration <= 0 || hovered || focused || hidden) return;
    const started = Date.now();
    const timer = setTimeout(() => dismiss.current(), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [identity, duration, hovered, focused, hidden]);
  return {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
    onFocus: () => setFocused(true),
    onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); },
  };
}
