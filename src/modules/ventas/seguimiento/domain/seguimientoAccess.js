import { sanitizeColumnOrder } from '../vista-principal/domain/tableLayout.js';
export const isOwnSalesView = user => String(user?.alcances?.['ventas:leer']?.tipo).toLowerCase() === 'propio';
export function initialSalesColumns(value, ownView) {
  const columns = sanitizeColumnOrder(value, {required:ownView ? ['creacion','orden'] : undefined});
  return ownView && !Array.isArray(value) ? columns.filter(id=>id!=='asesor') : columns;
}

// Restore Estado once for layouts saved by the previous, incorrect defaults.
// Later manual column choices keep their own persistence.
export function restoreOwnSalesStatus(layout) {
  if (!layout || layout.salesStatusVersion === 2 || !Array.isArray(layout.columns)) return layout;
  const columns=[...layout.columns];
  if (!columns.includes('estado')) {
    const reference=columns.includes('dni') ? columns.indexOf('dni') : columns.indexOf('orden');
    columns.splice(reference < 0 ? columns.length : reference + 1,0,'estado');
  }
  return {...layout,columns};
}
