import { useCallback, useState } from 'react';

// One open panel per bar; selections are owned by the caller, never this hook.
export function useCrmFilters() {
  const [panel, setPanel] = useState(null);
  const close = useCallback(() => setPanel(null), []);
  const open = useCallback((id, anchor) => setPanel({ id, anchor }), []);
  const toggle = useCallback((id, anchor) => setPanel(current => current?.id === id ? null : { id, anchor }), []);
  return { panel, open, close, toggle };
}
