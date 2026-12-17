import { useSyncExternalStore } from 'react';
import { AdminSessionContext } from './adminSessionContext.js';
import { WorkspaceQueryProvider } from '../query/WorkspaceQueryProvider.jsx';
import { DEMO_USER } from '../api/demoApi.js';
import './admin-session.css';

// Public showcase: a fixed demo user. No real authentication, tokens or network calls.
let user = DEMO_USER;
const listeners = new Set();
const store = {
  subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
  get: () => user,
};

export function AdminSessionProvider({ children }) {
  const current = useSyncExternalStore(store.subscribe, store.get, store.get);
  const value = {
    status: 'ready', user: current, error: null,
    logout: () => window.location.assign('/'),
    updateProfile: async operation => { user = await operation(); listeners.forEach(l => l()); return true; },
  };
  return <AdminSessionContext.Provider value={value}><WorkspaceQueryProvider key={current.id} identity={current.id}>{children}</WorkspaceQueryProvider></AdminSessionContext.Provider>;
}
