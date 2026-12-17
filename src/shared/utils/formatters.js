export const DISPLAY_NULL_LABEL = 'Sin definir';

/**
 * Muestra valores NULL, undefined o vacíos como "Sin definir" en la interfaz.
 * Nunca altera el valor subyacente de base de datos/formulario.
 */
export function formatNullLabel(value) {
  if (value === null || value === undefined) return DISPLAY_NULL_LABEL;
  const text = String(value).trim();
  if (text === '') return DISPLAY_NULL_LABEL;
  return text;
}

/**
 * Sanitiza entradas de formulario o payloads hacia la API REST.
 * Garantiza que "Sin definir" o cadenas vacías se envíen como `null` real y jamás se guarden como texto.
 */
export function sanitizeNullInput(value) {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  if (trimmed === '' || trimmed.toLowerCase() === DISPLAY_NULL_LABEL.toLowerCase()) {
    return null;
  }
  return trimmed;
}

export function sanitizeNumberOrNull(value) {
  const clean = sanitizeNullInput(value);
  if (clean === null) return null;
  const num = Number(clean);
  return Number.isFinite(num) ? num : null;
}

export function normalizarTexto(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function normalizarNumeroOrden(value) {
  const clean = sanitizeNullInput(value);
  if (!clean) return '';
  return clean
    .replace(/^#+/, '')
    .replace(/\s+/g, '')
    .replace(/[^0-9A-Za-z-]/g, '')
    .slice(0, 20);
}

export function normalizarTelefonoMovil(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  let normalized = digits;
  if (normalized.startsWith('051') && normalized.length > 9) {
    normalized = normalized.slice(3);
  } else if (normalized.startsWith('51') && normalized.length > 9) {
    normalized = normalized.slice(2);
  }
  return normalized.slice(0, 9);
}

const KNOWN_DOC_TYPES = new Set(['DNI', 'CE', 'RUC', 'PASS']);

export function normalizarDocumento(arg1, arg2 = 'DNI') {
  let value = arg1;
  let tipoDocumento = arg2;
  if (
    typeof arg1 === 'string' &&
    KNOWN_DOC_TYPES.has(arg1.toUpperCase()) &&
    !KNOWN_DOC_TYPES.has(String(arg2 || '').toUpperCase())
  ) {
    tipoDocumento = arg1.toUpperCase();
    value = arg2;
  }
  const raw = String(value || '').trim();
  if (tipoDocumento === 'DNI') {
    return raw.replace(/\D/g, '').slice(0, 8);
  }
  if (tipoDocumento === 'RUC') {
    return raw.replace(/\D/g, '').slice(0, 11);
  }
  return raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 12);
}

export function formatFechaCorta(dateInput) {
  const clean = sanitizeNullInput(dateInput);
  if (!clean) return DISPLAY_NULL_LABEL;
  const parsed = clean.includes('T') ? new Date(clean) : new Date(`${clean}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return clean;
  return parsed.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatHoraCorta(dateInput) {
  const clean = sanitizeNullInput(dateInput);
  if (!clean || !clean.includes('T')) return '';
  const parsed = new Date(clean);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateOnly(dateInput) {
  return formatFechaCorta(dateInput);
}

export function formatDateTimeShort(dateInput) {
  const fecha = formatFechaCorta(dateInput);
  if (fecha === DISPLAY_NULL_LABEL) return DISPLAY_NULL_LABEL;
  const hora = formatHoraCorta(dateInput);
  return hora ? `${fecha}, ${hora}` : fecha;
}

export function getHoyIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMesActualKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatPeriodoMesNombre(periodoKey) {
  const clean = sanitizeNullInput(periodoKey);
  if (!clean) return DISPLAY_NULL_LABEL;
  if (clean.toUpperCase() === 'TODOS') return 'Todos los meses';
  const match = clean.match(/^(\d{4})-(\d{2})$/);
  if (!match) return clean;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const date = new Date(year, month - 1, 1);
  return date
    .toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })
    .replace(' de ', ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

/**
 * Regla de dominio: Archivo mensual en Drive de ventas anteriores a tres meses completos,
 * siempre que estén cerradas y sin procesos pendientes.
 */
export const ESTADOS_CERRADOS_ARCHIVO = Object.freeze([
  'ACTIVO',
  'CANCELADO',
  'RECHAZADO',
]);

export function calcularMesCorteArchivoDrive(fechaReferencia = new Date()) {
  const refDate = fechaReferencia instanceof Date ? fechaReferencia : new Date(fechaReferencia);
  // Convertir a reloj de pared America/Lima (UTC-05:00)
  const limaWallTime = new Date(refDate.getTime() - 5 * 3600 * 1000);
  const refYear = limaWallTime.getUTCFullYear();
  const refMonthIndex = limaWallTime.getUTCMonth(); // 0-indexed (Septiembre = 8)
  const cutoffDate = new Date(Date.UTC(refYear, refMonthIndex - 4, 1));
  const y = cutoffDate.getUTCFullYear();
  const m = String(cutoffDate.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function esElegibleArchivoHistoricoDrive(venta, fechaReferencia = new Date()) {
  if (!venta) return false;
  const estado = String(venta.estadoVenta || venta.estado_venta || '').trim().toUpperCase();
  const estaCerrada = ESTADOS_CERRADOS_ARCHIVO.includes(estado);
  const tieneProcesoPendiente = Boolean(
    venta.tieneProcesoPendiente ?? venta.tiene_proceso_pendiente ?? false
  );
  const hasExplicitCierre =
    venta.cierreComprobado !== undefined || venta.cierre_comprobado !== undefined;
  const cierreComprobado = hasExplicitCierre
    ? Boolean(venta.cierreComprobado ?? venta.cierre_comprobado)
    : estaCerrada;

  if (!estaCerrada || !cierreComprobado || tieneProcesoPendiente) return false;

  const fechaRaw = String(venta.fechaVenta || venta.fecha_venta || '').trim();
  if (!fechaRaw) return false;

  const refDate = fechaReferencia instanceof Date ? fechaReferencia : new Date(fechaReferencia);
  if (Number.isNaN(refDate.getTime())) return false;

  // Primer día del mes en curso a las 00:00:00 en America/Lima (UTC-05:00), menos 3 meses completos
  const limaWallTime = new Date(refDate.getTime() - 5 * 3600 * 1000);
  const refYear = limaWallTime.getUTCFullYear();
  const refMonthIndex = limaWallTime.getUTCMonth();
  const cutoffInstantUtcMs = Date.UTC(refYear, refMonthIndex - 3, 1, 5, 0, 0, 0);

  const normalizedIso = fechaRaw.includes('T') ? fechaRaw : `${fechaRaw}T00:00:00-05:00`;
  const ventaDate = new Date(normalizedIso);
  if (Number.isNaN(ventaDate.getTime())) return false;

  return ventaDate.getTime() < cutoffInstantUtcMs;
}
