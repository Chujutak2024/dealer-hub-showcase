import { QueryClient } from '@tanstack/react-query';
export function createWorkspaceQueryClient() {
  return new QueryClient({ defaultOptions: { queries: {
    staleTime: 30_000, gcTime: 300_000, retry: false,
    refetchOnWindowFocus: false, refetchOnReconnect: true,
  }, mutations: { retry: false } } });
}
let workspace = null;
export function bindWorkspaceCache(client, identity) {
  const current = { client, identity };
  workspace = current;
  return () => { if (workspace === current) workspace = null; client.clear(); };
}
export const getWorkspaceCache = () => workspace;
export function normalizeQueryValue(value) {
  if (Array.isArray(value)) return value.map(normalizeQueryValue);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(key => value[key] !== undefined).map(key => [key, normalizeQueryValue(value[key])]));
  return value;
}
