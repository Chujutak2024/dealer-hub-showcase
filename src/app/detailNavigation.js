import { resolveRoute } from './routes.js';
const forbiddenPathChars = value => [...value].some(char=>char === '\\' || char.charCodeAt(0) < 32);

// A detail belongs to its caller, not to a fixed list of module pages.
// Route registration is the boundary: future modules become valid callers there.
export function validatedDetailOrigin(candidate, detailKey, resolver = resolveRoute) {
  if (typeof candidate === 'string') {
    if (!candidate.startsWith('/') || candidate.startsWith('//') || forbiddenPathChars(candidate)) return null;
    const url = new URL(candidate, 'http://workspace.invalid');
    candidate = { pathname:url.pathname, search:url.search, hash:url.hash };
  }
  if (!candidate || typeof candidate.pathname !== 'string' || !candidate.pathname.startsWith('/') || candidate.pathname.startsWith('//') || /[?#]/.test(candidate.pathname) || forbiddenPathChars(candidate.pathname)) return null;
  const route = resolver(candidate.pathname)?.route;
  if (!route || route.detailKey === detailKey) return null;
  const search = candidate.search || '', hash = candidate.hash || '';
  if (typeof search !== 'string' || typeof hash !== 'string' || (search && !search.startsWith('?')) || (hash && !hash.startsWith('#'))) return null;
  return {pathname:candidate.pathname, search, hash, state:candidate.state ?? null};
}

export function createDetailOrigin(location, detailKey) {
  if (resolveRoute(location)?.route.detailKey === detailKey) {
    return validatedDetailOrigin(location.state?.detailOrigin, detailKey)
      || validatedDetailOrigin(location.state?.advisorReturnTo, detailKey);
  }
  return validatedDetailOrigin(location, detailKey);
}

export function detailEntryOptions(location, detailKey) {
  const replacingDetail = resolveRoute(location)?.route.detailKey === detailKey;
  const origin = createDetailOrigin(location, detailKey);
  return {
    replace:replacingDetail,
    state:{detailOrigin:origin, detailReturnViaHistory:!!origin && (replacingDetail ? location.state?.detailReturnViaHistory === true : true)},
  };
}

export function detailReturnTarget(location, detailKey, fallback) {
  const origin = validatedDetailOrigin(location.state?.detailOrigin, detailKey)
    || validatedDetailOrigin(location.state?.advisorReturnTo, detailKey)
    || validatedDetailOrigin(fallback, detailKey);
  if (!origin) throw new Error('El detalle necesita un destino interno de respaldo.');
  return {to:origin.pathname + origin.search + origin.hash, state:origin.state};
}
