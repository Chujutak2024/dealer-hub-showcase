import { generatePath, matchRoutes } from 'react-router-dom';

// Public showcase route registry: Inicio (/), Dashboard (/dashboard), Portabilidad (/ventas).
export const routes = [
  { id: 'home', path: '/', screen: 'inicio', page: 'landing' },
  { id: 'loginEntry', path: '/login', redirect: 'dashboard' },
  { id: 'dashboard', path: '/dashboard', screen: 'dashboard', page: 'dashboard' },
  { id: 'sales', path: '/ventas', screen: 'seguimiento', page: 'seguimiento' },
  { id: 'salesAlias', path: '/ventas/seguimiento', redirect: 'sales' },
  { id: 'register', path: '/ventas/registrar', screen: 'seguimiento', page: 'seguimiento', overlay: 'register' },
  { id: 'order', path: '/ventas/orden/:id', screen: 'seguimiento', page: 'seguimiento', overlay: true },
  { id: 'editOrder', path: '/ventas/orden/:id/editar', screen: 'seguimiento', page: 'seguimiento', overlay: true },
  // Kept only so existing internal links resolve safely without breaking components.
  { id: 'team', path: '/ventas/equipo/:name', redirect: 'sales' },
  { id: 'advisor', path: '/ventas/asesor/:id', redirect: 'sales' },
  { id: 'collections', path: '/cobranzas', redirect: 'sales' },
  { id: 'coverage', path: '/cobertura', redirect: 'sales' },
  { id: 'profile', path: '/perfil', redirect: 'dashboard' },
  { id: 'staff', path: '/personal', redirect: 'dashboard' },
  { id: 'staffCalendar', path: '/personal/calendario', redirect: 'dashboard' },
  { id: 'staffOjt', path: '/personal/ojt', redirect: 'dashboard' },
  { id: 'clients', path: '/clientes', redirect: 'sales' },
];
export function routeTo(id, params = {}, query = {}) {
  const route = routes.find(item => item.id === id);
  if (!route) throw new Error('Ruta desconocida: ' + id);
  const encoded = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, String(value)]));
  const search = new URLSearchParams(Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== ''));
  return generatePath(route.path, encoded) + (search.size ? '?' + search : '');
}
export function resolveRoute(location) {
  return matchRoutes(routes, typeof location === 'string' ? location : location.pathname)?.at(-1) ?? null;
}
export function workspaceLocation(location) {
  const background = location.state?.backgroundLocation;
  return resolveRoute(location)?.route.overlay && background && resolveRoute(background) && !resolveRoute(background)?.route.overlay
    ? background : location;
}
