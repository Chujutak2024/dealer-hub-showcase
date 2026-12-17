// Local mock API for the public showcase. Every request is answered in the browser;
// nothing leaves the page. All data is fictitious.
import { ASESORES_MOCK, PLANES_MOCK, UBIGEO_MOCK } from './mockData.js';

export const DEMO_USER = {
  id: 'demo-user-0001',
  email: 'demo@dealerhub.example',
  nombreCompleto: 'Demo Admin',
  nombreVisible: 'Demo Admin',
  estado: 'ACTIVO',
  esAdmin: true,
  vinculado: true,
  perfiles: [{ codigo: 'ADMINISTRADOR', nombre: 'Administrador' }],
  capacidades: ['ventas:leer', 'ventas:crear', 'ventas:editar', 'personal:administrar'],
  alcances: {
    'ventas:leer': { tipo: 'global' },
    'ventas:crear': { tipo: 'global' },
    'ventas:editar': { tipo: 'global' },
    'personal:administrar': { tipo: 'global' },
  },
};

const DEMO_SALE_CONFIG = {
  operador: 'Operador Demo',
  habilitada: false,
  prepagoPostpago: false,
  postpagoPostpago: false,
  correoObligatorio: false,
  grabacionObligatoria: false,
  version: 1,
  portabilidad: { habilitada: true, correoObligatorio: false },
  lineaNueva: { habilitada: false, correoObligatorio: false },
  ajustes: {
    PORTABILIDAD: { correo: 'OPCIONAL', contacto: 'OPCIONAL', grabacion: null, columnas: null },
  },
};

const DEMO_COVERAGE = {
  version: 1,
  incluyeDireccionesRecojo: true,
  distritos: UBIGEO_MOCK.map((u, idx) => ({
    ubigeo: u.ubigeo,
    departamento: u.departamento,
    provincia: u.provincia,
    distrito: u.distrito,
    modalidad: idx % 3 === 0 ? 'RECOJO' : 'DELIVERY',
    localidad: '',
    direccion: idx % 3 === 0 ? `Centro de atención ${u.distrito} (Demo)` : '',
  })),
};

const handlers = [
  [/^\/api\/v1\/me$/, () => DEMO_USER],
  [/^\/api\/v1\/me\/apariencia/, () => ({ empresa: { nombre: 'Dealer Hub' }, personal: null })],
  [/^\/api\/v1\/ventas\/configuracion-migracion/, () => DEMO_SALE_CONFIG],
  [/cobertura/, () => DEMO_COVERAGE],
  [/^\/api\/v1\/asesores/, () => ASESORES_MOCK],
  [/^\/api\/v1\/planes/, () => PLANES_MOCK],
  [/ubigeo/, () => UBIGEO_MOCK],
];

const delay = () => new Promise(resolve => setTimeout(resolve, 60));

export async function demoRequest(path, options = {}) {
  await delay();
  const clean = String(path).split('?')[0];
  const method = (options.method || 'GET').toUpperCase();
  const match = handlers.find(([pattern]) => pattern.test(clean));
  if (match) return match[1](path, options);
  if (method !== 'GET') return { ok: true, demo: true };
  return [];
}
