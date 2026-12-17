import { useLayoutEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { requestJson } from '../api/httpClient.js';
import { useAdminSession } from '../auth/adminSessionContext.js';
import { SessionLoading } from '../auth/SessionLoading.jsx';
import { AppearanceContext, useBrandTitle } from './appearanceContext.js';
import { appearanceTokens } from './appearanceColors.js';
import { resolveActiveWallpaper } from './appearanceWallpapers.js';

const endpoint = '/api/v1/me/apariencia';

export function AppearanceProvider({ children }) {
  const { user } = useAdminSession();
  const client = useQueryClient();
  const [preview, setPreview] = useState(null);
  const queryKey = [user.id, 'appearance'];
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => requestJson(endpoint, { signal, timeoutMs: 2500 }),
    staleTime: Infinity,
    retry: false,
  });
  const save = useMutation({
    mutationFn: async ({ scope, palette }) => requestJson(endpoint + '/' + scope, { method: 'PUT', body: palette }),
    onMutate: () => client.cancelQueries({ queryKey }),
    onSuccess: (palette, { scope }) => {
      client.setQueryData(queryKey, previous => ({ ...previous, [scope]: palette }));
    },
  });
  const companyBgChanged = preview?.scope === 'empresa' && (
    (preview.palette?.fondo ?? null) !== (query.data?.empresa?.fondo ?? null)
    || (preview.palette?.fondoImagen ?? null) !== (query.data?.empresa?.fondoImagen ?? null)
  );
  const empresa = preview?.scope === 'empresa' ? preview.palette : query.data?.empresa;
  const personal = companyBgChanged ? null
    : preview?.scope === 'personal' ? preview.palette : query.data?.personal;
  useBrandTitle(empresa?.nombre);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const tokens = appearanceTokens(empresa, personal);
    const entries = Object.entries(tokens);
    const wallpaper = resolveActiveWallpaper(empresa, personal);
    if (empresa?.acento && tokens['--crm-primary-fill']) root.dataset.crmCustomAccent = '';
    if (tokens['--crm-nav-focus']) root.dataset.crmCustomMenu = '';
    for (const [name, value] of entries) root.style.setProperty(name, value);
    if (wallpaper) {
      root.dataset.crmWallpaper = wallpaper.id;
      root.dataset.crmWallpaperTone = wallpaper.tono;
      root.style.setProperty('--crm-wallpaper-url', `url("${wallpaper.src}")`);
    }
    return () => {
      delete root.dataset.crmCustomAccent;
      delete root.dataset.crmCustomMenu;
      delete root.dataset.crmWallpaper;
      delete root.dataset.crmWallpaperTone;
      root.style.removeProperty('--crm-wallpaper-url');
      for (const [name] of entries) root.style.removeProperty(name);
    };
  }, [empresa, personal]);

  if (query.isPending && !query.isPaused) return <SessionLoading label="Cargando apariencia…"/>;
  return <AppearanceContext.Provider value={{ query, save, setPreview, empresa }}>{children}</AppearanceContext.Provider>;
}
