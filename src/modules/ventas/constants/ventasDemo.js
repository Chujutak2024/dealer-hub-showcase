// Visual fixtures retained by the standalone advisor detail. Separate from the sales API.
export const groups = [
  { id: 'equipo-01', name: 'Equipo 01', lead: 'Giannina', supervisor: { name: 'Giannina De la Cruz', initials: 'GD' }, color: '#0073ea', textColor: 'var(--crm-blue-ink)', target: 75 },
  { id: 'zona-sur', name: 'Zona Sur', lead: 'Angely', supervisor: { name: 'Angely Torres', initials: 'AT' }, color: '#fdab3d', textColor: 'var(--crm-amber-ink)', target: 75 },
  { id: 'zona-norte', name: 'Zona Norte', lead: 'José', supervisor: { name: 'José Pérez', initials: 'JP' }, color: '#00ca72', textColor: 'var(--crm-green-ink)', target: 50 },
];
export const advisors = [
  { id: 'alexander', name: 'Alexander De la Cruz', initials: 'AC', group: 'equipo-01', status: 'Activo', weeks: [14, 24], total: 38 },
  { id: 'fiorella', name: 'Fiorella Camanilla', initials: 'FC', group: 'equipo-01', status: 'Activo', weeks: [18, 26], total: 44 },
  { id: 'jennifer', name: 'Jennifer Benvidente', initials: 'JB', group: 'equipo-01', status: 'Activo', weeks: [12, 36], total: 48 },
  { id: 'angely', name: 'Angely Torres', initials: 'AT', group: 'zona-sur', status: 'Activo', weeks: [8, 12], total: 20 },
  { id: 'daniela', name: 'Daniela Rojas', initials: 'DR', group: 'zona-sur', status: 'Inactivo', weeks: [15, 9], total: 24 },
  { id: 'mariana', name: 'Mariana Sánchez', initials: 'MS', group: 'zona-sur', status: 'Vacaciones', weeks: [20, 14], total: 34 },
  { id: 'luis', name: 'Luis Mendoza', initials: 'LM', group: 'zona-norte', status: 'Activo', weeks: [18, 10], total: 28, days: [6, 6, 6, 4, 6], paid: 21, plans: [2, 5, 4, 3, 3, 3, 2, 4, 2] },
  { id: 'jose', name: 'José Ramírez', initials: 'JR', group: 'zona-norte', status: 'Activo', weeks: [9, 21], total: 30, days: [3, 4, 2, 10, 11], paid: 24, plans: [3, 6, 5, 4, 2, 3, 2, 4, 1] },
];
export const planCodes = ['PL29', 'PL39', 'PL49', 'PL55', 'PL65', 'PL69', 'PL79', 'PL105', 'PL109'];
export const dayLabels = ['Jue 01', 'Vie 02', 'Sáb 03', 'Lun 05', 'Mar 06'];
export const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export { tableNumber as amountFormat } from '../domain/tablePresentation.js';
