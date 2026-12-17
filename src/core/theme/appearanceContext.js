import { createContext, useContext, useLayoutEffect } from 'react';

export const AppearanceContext = createContext(null);

export function useAppearance() {
  return useContext(AppearanceContext);
}

export function useBrandTitle(nombre) {
  useLayoutEffect(() => {
    const title = nombre?.trim();
    if (!title) return undefined;
    const original = document.title;
    document.title = title;
    return () => { document.title = original; };
  }, [nombre]);
}
