import { useMemo, useState } from 'react';
import { DropdownGroupContext } from './dropdownGroupContext.js';

// Only one nested option menu stays open within a filter panel.
export function CrmDropdownGroup({ children }) {
  const [active, setActive] = useState(null);
  const value = useMemo(() => ({ active, setActive }), [active]);
  return <DropdownGroupContext value={value}>{children}</DropdownGroupContext>;
}
