import { workspaceLocation } from './routes.js';

export function activeModule(location) {
  const path = workspaceLocation(location).pathname;
  if (path === '/dashboard') return 'dashboard';
  if (path === '/ventas' || path.startsWith('/ventas/')) return 'sales';
  return null;
}

export function needsSalesSupervisors(location) {
  return activeModule(location) === 'sales';
}

export function moduleContext(area) {
  if (area === 'sales') return { id: 'crm-sales-context', label: 'Portabilidad' };
  return null;
}
