import { useMemo, useState } from 'react';
import { useAdminSession } from '../auth/adminSessionContext.js';
import { preferenceKey } from '../auth/workspacePreferences.js';
import { PersonDisplayContext } from './personDisplayContext.js';
export function PersonDisplayProvider({ children }) {
  const { user } = useAdminSession();
  return <PersonPreferences key={user.id} userId={user.id}>{children}</PersonPreferences>;
}
function PersonPreferences({ userId, children }) {
  const key = preferenceKey(userId, 'person-display-v1');
  const [display, update] = useState(() => {
    try { return localStorage.getItem(key) === 'name' ? 'name' : 'avatar'; }
    catch { return 'avatar'; }
  });
  const value = useMemo(() => ({ display, setDisplay(next) {
    const mode = next === 'name' || next === 'nickname' ? 'name' : 'avatar';
    update(mode);
    try { localStorage.setItem(key, mode); } catch { /* The current preference still works in memory. */ }
  } }), [display, key]);
  return <PersonDisplayContext value={value}>{children}</PersonDisplayContext>;
}
