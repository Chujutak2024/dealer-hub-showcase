import { requestJson } from './httpClient.js';

// Both backend versions expose this route. The V65 response also contains the other sale types.
const endpoint = '/api/v1/ventas/configuracion-migracion';
export const migrationConfigKey = userId => [userId, 'configuracion-tipos-venta'];
export const saleTypeOptions = [
  ['PORTABILIDAD', 'Portabilidad'], ['LINEA_NUEVA', 'Línea nueva'], ['MIGRACION', 'Migración'],
];
export function saleFieldSettings(config, operation) {
  const stored = config?.ajustes?.[operation];
  const migration = operation === 'MIGRACION';
  const base = migration ? config : config?.[operation === 'PORTABILIDAD' ? 'portabilidad' : 'lineaNueva'];
  return stored ?? {
    correo: base?.correoObligatorio ? 'OBLIGATORIO' : 'OPCIONAL',
    contacto: 'OPCIONAL',
    grabacion: migration ? (base?.grabacionObligatoria ? 'OBLIGATORIO' : 'OPCIONAL') : null,
    columnas: null,
  };
}

function normalizeConfig(config) {
  if (config.portabilidad && config.lineaNueva) return config;
  const defaults = { habilitada: true, correoObligatorio: false };
  return { ...config, portabilidad: { ...defaults }, lineaNueva: { ...defaults }, legacy: true };
}

export async function readMigrationConfig(signal) {
  return normalizeConfig(await requestJson(endpoint, { signal }));
}

export async function updateMigrationConfig({ legacy, ...body }) {
  const migration = { ...body };
  delete migration.portabilidad;
  delete migration.lineaNueva;
  const config = await requestJson(endpoint, { method: 'PUT', body: legacy ? migration : body });
  return normalizeConfig(config);
}
