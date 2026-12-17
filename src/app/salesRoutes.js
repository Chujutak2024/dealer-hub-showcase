import { resolveRoute, routeTo } from './routes.js';
export const SALES_MAIN_PATH = routeTo('sales');
export const salesScreenKey = pathname => resolveRoute(pathname)?.route.screen === 'seguimiento' ? 'seguimiento' : pathname;
