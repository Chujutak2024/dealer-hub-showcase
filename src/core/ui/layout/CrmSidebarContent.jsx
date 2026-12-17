import { useContext, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { SidebarContentContext } from '../../context/sidebarContentContext.js';

// The page retains its state and queries while presenting controls in the shell.
export function CrmSidebarContentProvider({ children }) {
  const [target, setTarget] = useState(null);
  const value = useMemo(() => ({ target, setTarget }), [target]);
  return <SidebarContentContext.Provider value={value}>{children}</SidebarContentContext.Provider>;
}

export function CrmSidebarOutlet({ className, label }) {
  const context = useContext(SidebarContentContext);
  return <section ref={context?.setTarget} className={className} aria-label={label} />;
}

export function CrmSidebarContent({ children }) {
  const context = useContext(SidebarContentContext);
  // Keep controls reachable when the sidebar is collapsed or absent.
  return context?.target ? createPortal(children, context.target) : children;
}
