// Textos del login con contexto (Critiquito P-2, P-3, #1 y #5). Sin dependencias de React.
import { sectionNameForPath } from './capabilityLabels.js';

export const SESSION_EXPIRED_FALLBACK = 'Tu sesión venció. Inicia sesión otra vez para continuar.';
export const LOGGED_OUT_MESSAGE = 'Cerraste sesión.';
export const CSRF_RETRY_FAILED_MESSAGE = 'No pudimos guardar por un problema de seguridad de la sesión. Tus datos siguen aquí: vuelve a pulsar Guardar.';

/** Solo AUTH_SESSION_EXPIRED es «sesión vencida». UNAUTHORIZED (sin cookie) significa «inicia sesión». */
export function isSessionExpired(error) {
  return error?.code === 'AUTH_SESSION_EXPIRED';
}

/** Mensaje de sesión vencida: el de AUTH_SESSION_EXPIRED si trae texto, o el texto por defecto. */
export function sessionExpiredMessage(error) {
  const message = typeof error?.message === 'string' ? error.message.trim() : '';
  return isSessionExpired(error) && message ? message : SESSION_EXPIRED_FALLBACK;
}

// Aviso de sesión vencida «pegajoso» para esta pestaña (D-NAV-03): sobrevive al 401
// UNAUTHORIZED posterior, a la redirección y al primer chequeo de /login. Solo se borra
// tras un login correcto o cuando la persona lo cierra. Nunca guarda datos de la cuenta.
export const EXPIRED_NOTICE_KEY = 'dealerhub_auth_expired_notice_v1';
export function defaultNoticeStorage() {
  try { return typeof sessionStorage === 'undefined' ? null : sessionStorage; } catch { return null; }
}
export function rememberExpiredNotice(message, storage = defaultNoticeStorage()) {
  try { storage?.setItem(EXPIRED_NOTICE_KEY, String(message || SESSION_EXPIRED_FALLBACK)); } catch { /* sin almacenamiento: queda en memoria */ }
}
export function readExpiredNotice(storage = defaultNoticeStorage()) {
  try { const value = storage?.getItem(EXPIRED_NOTICE_KEY); return value ? value : null; } catch { return null; }
}
export function clearExpiredNotice(storage = defaultNoticeStorage()) {
  try { storage?.removeItem(EXPIRED_NOTICE_KEY); } catch { /* noop */ }
}

/**
 * Aviso informativo del login. `primary` explica por qué se está en /login; `secondary`
 * (opcional) indica el destino cuando el principal es la sesión vencida.
 */
export function loginContextNotice({ reason, message, from } = {}) {
  const hasFrom = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') && from !== '/login';
  const section = hasFrom ? sectionNameForPath(from) : null;
  if (reason === 'logged-out') return { primary: LOGGED_OUT_MESSAGE, secondary: '' };
  if (reason === 'expired') return { primary: message || SESSION_EXPIRED_FALLBACK, secondary: section ? `Al entrar volverás a ${section}.` : '' };
  if (hasFrom) return { primary: section ? `Inicia sesión para ir a ${section}.` : 'Inicia sesión para continuar.', secondary: '' };
  return { primary: '', secondary: '' };
}

/** Segundos de espera desde details.retryAfterSeconds o la cabecera Retry-After (ya parseada). */
export function retryAfterSecondsOf(error) {
  const candidates = [error?.details?.retryAfterSeconds, error?.retryAfterSeconds];
  for (const value of candidates) {
    const seconds = Number(value);
    if (Number.isFinite(seconds) && seconds > 0) return Math.ceil(seconds);
  }
  return null;
}

export function isRateLimited(error) {
  return error?.code === 'AUTH_RATE_LIMITED' || error?.status === 429;
}

export function formatWait(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  if (seconds < 60) return `${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
}

/** Texto del 429 AUTH_RATE_LIMITED. Sin tiempo conocido usa una espera genérica. */
export function rateLimitMessage(seconds) {
  const wait = formatWait(seconds);
  return wait
    ? `Demasiados intentos con este correo. Espera ${wait} y vuelve a intentarlo.`
    : 'Demasiados intentos con este correo. Espera unos minutos y vuelve a intentarlo.';
}

/** Parsea Retry-After (segundos o fecha HTTP) a segundos. */
export function parseRetryAfter(value, now = Date.now()) {
  if (value === null || value === undefined || value === '') return null;
  const text = String(value).trim();
  if (/^\d+$/.test(text)) return Number(text) > 0 ? Number(text) : null;
  const date = Date.parse(text);
  if (Number.isNaN(date)) return null;
  const seconds = Math.ceil((date - now) / 1000);
  return seconds > 0 ? seconds : null;
}
