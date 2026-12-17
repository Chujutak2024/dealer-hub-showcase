// Cliente HTTP centralizado para comunicación con la API REST de Spring Boot
// Cumple con ApiResponse<T>, Authorization: Bearer, cancelación por AbortController y detección de errores tipados.

import { CSRF_RETRY_FAILED_MESSAGE, parseRetryAfter } from '../auth/authMessages.js';
import { friendlyApiMessage } from '../auth/capabilityLabels.js';
import { demoRequest } from './demoApi.js';

const DEFAULT_API_BASE_URL = '/api';

let runtimeApiMode = null;
let tokenProvider = null;
let csrfProvider = null;
let csrfRejectedListener = null;
let unauthorizedListener = null;

const activeControllers = new Set();
let requestGeneration = 0;

export class ApiHttpError extends Error {
  constructor(message, options = {}) {
    super(typeof message === 'string' ? message : options.message || 'Error de comunicación con el servidor.');
    this.name = 'ApiHttpError';
    this.status = options.status ?? 500;
    this.code = options.code || 'API_ERROR';
    this.details = options.details || null;
    this.currentRecord = options.currentRecord || null;
    this.retryAfterSeconds = options.retryAfterSeconds ?? null;
  }
}

export function getApiBaseUrl() {
  if (typeof process !== 'undefined' && process.env?.VITE_API_BASE_URL) {
    return String(process.env.VITE_API_BASE_URL).replace(/\/+$/, '');
  }
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) {
    return String(import.meta.env.VITE_API_BASE_URL).replace(/\/+$/, '');
  }
  return DEFAULT_API_BASE_URL;
}

export function setRuntimeApiMode(mode) {
  if (!mode) {
    runtimeApiMode = null;
    return;
  }
  const normalized = String(mode).trim().toLowerCase();
  runtimeApiMode = normalized === 'demo' ? 'demo' : 'rest';
}

export function getConfiguredApiMode() {
  return 'demo'; // Public showcase: always local mocks.
  // eslint-disable-next-line no-unreachable
  if (runtimeApiMode) return runtimeApiMode;
  if (typeof process !== 'undefined' && process.env?.VITE_API_MODE) {
    return String(process.env.VITE_API_MODE).trim().toLowerCase() === 'demo' ? 'demo' : 'rest';
  }
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_MODE) {
    return String(import.meta.env.VITE_API_MODE).trim().toLowerCase() === 'demo' ? 'demo' : 'rest';
  }
  return 'rest';
}

export function setTokenProvider(provider) {
  tokenProvider = provider;
}

export function setCsrfProvider(provider, onRejected = null) { csrfProvider = provider; csrfRejectedListener = onRejected; }

export function setUnauthorizedListener(callback) {
  unauthorizedListener = callback;
}

export function cancelAllPendingRequests() {
  requestGeneration += 1;
  activeControllers.forEach((controller) => {
    try { controller.abort(); } catch { /* noop */ }
  });
  activeControllers.clear();
}

export function resolveApiUrl(path, baseUrl = getApiBaseUrl()) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const cleanBase = (baseUrl || '').replace(/\/+$/, '');

  if (!cleanBase) {
    return cleanPath;
  }

  // Si baseUrl termina en '/api' y cleanPath empieza con '/api/' o es '/api',
  // fusionar para no duplicar el prefijo '/api'
  if (cleanBase.endsWith('/api') && (cleanPath === '/api' || cleanPath.startsWith('/api/'))) {
    return `${cleanBase.slice(0, -4)}${cleanPath}`;
  }

  return `${cleanBase}${cleanPath}`;
}

export async function requestJson(path, options = {}) {
  if (getConfiguredApiMode() === 'demo') return demoRequest(path, options);
  const generation = options._requestGeneration ?? requestGeneration;
  const url = resolveApiUrl(path);

  const controller = new AbortController();
  activeControllers.add(controller);
  const onExternalAbort = () => controller.abort();
  if (options.signal?.aborted) controller.abort();
  else options.signal?.addEventListener('abort', onExternalAbort, { once: true });
  const timeoutMs = options.timeoutMs ?? 10000;
  let timedOut = false;
  const timeoutError = () => new ApiHttpError('El servidor tardó demasiado en responder. Comprueba el resultado antes de volver a intentar.', { status: 0, code: 'REQUEST_TIMEOUT' });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);

  const assertActive = () => {
    if (timedOut) throw timeoutError();
    if (generation !== requestGeneration || controller.signal.aborted) {
      throw new ApiHttpError('La solicitud fue cancelada.', { status: 0, code: 'REQUEST_ABORTED' });
    }
  };

  try {
    assertActive();
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    const isBlob = typeof Blob !== 'undefined' && options.body instanceof Blob;

    let authHeader = {};
    if (options?.headers?.Authorization) {
      authHeader = { Authorization: options.headers.Authorization };
    } else if (typeof tokenProvider === 'function') {
      try {
        const token = await tokenProvider();
        if (token && !(getConfiguredApiMode() === 'rest' && String(token).startsWith('demo-token-'))) {
          authHeader = { Authorization: `Bearer ${token}` };
        }
      } catch { /* noop */ }
    } else if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem('gestorv2_auth_session');
        if (raw) {
          const parsed = JSON.parse(raw);
          const token = parsed?.token;
          if (token && !(getConfiguredApiMode() === 'rest' && String(token).startsWith('demo-token-'))) {
            authHeader = { Authorization: `Bearer ${token}` };
          }
        }
      } catch { /* noop */ }
    }

    assertActive();
    const method = (options.method || 'GET').toUpperCase();
    const csrfHeaders = typeof csrfProvider === 'function' && !['GET', 'HEAD', 'OPTIONS'].includes(method) && !authHeader.Authorization
      ? { 'X-CSRF-TOKEN': await csrfProvider() } : {};
    assertActive();
    const headers = {
      Accept: 'application/json',
      ...(isFormData || isBlob ? {} : { 'Content-Type': 'application/json' }),
      ...authHeader,
      ...csrfHeaders,
      ...(options.headers || {}),
    };

    const requestBody = options.body === undefined
      ? undefined
      : isFormData || isBlob || typeof options.body === 'string'
      ? options.body
      : JSON.stringify(options.body);

    const response = await fetch(url, {
      method,
      // Bearer authenticates explicitly; cookies shared by other localhost apps
      // must not accompany it. Real cookie sessions still include cookies/CSRF.
      credentials: authHeader.Authorization ? 'omit' : 'include',
      headers,
      body: requestBody,
      signal: controller.signal,
    });

    assertActive();
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json().catch(() => null) : null;
    assertActive();

    if (!response.ok) {
      const errorObj = payload?.error || payload || {};
      if (response.status === 401 && !options.ignoreUnauthorized && typeof unauthorizedListener === 'function') {
        // El listener recibe el código/mensaje (p. ej. AUTH_SESSION_EXPIRED) para el aviso del login.
        try { unauthorizedListener({ status: 401, code: errorObj.code || null, message: errorObj.message || null }); } catch { /* noop */ }
      }

      if (errorObj.code === 'AUTH_CSRF_REJECTED') {
        csrfRejectedListener?.();
        // Token rotado (otra pestaña, login): pedir uno nuevo y reintentar una sola vez.
        // El backend rechazó antes de procesar, así que el reintento no duplica escrituras.
        if (csrfHeaders['X-CSRF-TOKEN'] && !options._csrfRetried) {
          activeControllers.delete(controller);
          clearTimeout(timer);
          return requestJson(path, { ...options, _csrfRetried: true, _requestGeneration: generation });
        }
        if (options._csrfRetried) {
          throw new ApiHttpError(CSRF_RETRY_FAILED_MESSAGE, { status: response.status, code: errorObj.code, details: errorObj.details || null });
        }
      }
      const fieldErrors = Array.isArray(errorObj.details)
        ? errorObj.details.map((d) => (d.field ? `${d.field}: ${d.message}` : d.message)).filter(Boolean).join(' · ')
        : '';

      let baseMessage = errorObj.message;
      if (!baseMessage) {
        if (response.status === 401) baseMessage = 'No autorizado o sesión expirada.';
        else if (response.status === 403) baseMessage = 'No tienes permiso para hacer esta operación.';
        else if (response.status === 404) baseMessage = 'Recurso no encontrado.';
        else if (response.status === 409) baseMessage = 'Conflicto de concurrencia o versión en el servidor.';
        else baseMessage = `Error del servidor (HTTP ${response.status}).`;
      }

      baseMessage = friendlyApiMessage(baseMessage, { status: response.status, details: errorObj.details }) || baseMessage;
      const retryAfterSeconds = response.status === 429 ? parseRetryAfter(response.headers.get('retry-after')) : null;
      throw new ApiHttpError(fieldErrors ? `${baseMessage} (${fieldErrors})` : baseMessage, {
        status: response.status,
        retryAfterSeconds,
        code: errorObj.code || (response.status === 409 ? 'VENTAS_CONCURRENCY_CONFLICT' : response.status === 403 ? 'ACCESS_DENIED' : response.status === 401 ? 'UNAUTHORIZED' : `HTTP_${response.status}`),
        details: errorObj.details || null,
        currentRecord: errorObj.currentRecord || payload?.currentRecord || null,
      });
    }

    if (options.responseType === 'blob') {
      const expectedType = options.headers?.Accept;
      if (contentType.split(';')[0] !== expectedType) {
        await response.body?.cancel();
        throw new ApiHttpError('El servidor no devolvió el archivo esperado.', {
          status: response.status, code: 'UNEXPECTED_CONTENT_TYPE',
        });
      }
      const file = await response.blob();
      assertActive();
      return file;
    }

    // Desempaquetado del envoltorio ApiResponse<T>
    if (payload && typeof payload === 'object' && ('data' in payload || payload.success === true)) {
      return payload.data !== undefined ? payload.data : payload;
    }
    return payload;
  } catch (err) {
    if (err instanceof ApiHttpError) throw err;
    if (err?.name === 'AbortError') {
      if (timedOut) throw timeoutError();
      throw new ApiHttpError('La solicitud fue cancelada.', { status: 0, code: 'REQUEST_ABORTED' });
    }
    throw new ApiHttpError('No se pudo conectar con el servidor backend REST de GestorV2.', {
      status: 0,
      code: 'NETWORK_UNAVAILABLE',
    });
  } finally {
    options.signal?.removeEventListener('abort', onExternalAbort);
    activeControllers.delete(controller);
    clearTimeout(timer);
  }
}

export default requestJson;
