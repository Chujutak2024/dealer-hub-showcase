export const SOLID_THEMES = [
  { id: 'nieve', nombre: 'Nieve', color: '#FFFFFF' },
  { id: 'cielo', nombre: 'Cielo', color: '#DCEBFA' },
  { id: 'menta', nombre: 'Menta', color: '#DDF3EA' },
  { id: 'arena', nombre: 'Arena', color: '#F4EBDD' },
  { id: 'lavanda', nombre: 'Lavanda', color: '#E9E5FA' },
  { id: 'rosa', nombre: 'Rosa', color: '#F8E4EC' },
  { id: 'pizarra', nombre: 'Pizarra', color: '#E3E8F0' },
];

// Public showcase: wallpaper images are not bundled.
export const WALLPAPER_THEMES = [];

const BY_ID = new Map(WALLPAPER_THEMES.map(theme => [theme.id, theme]));

export function findWallpaper(id) {
  if (typeof id !== 'string') return null;
  return BY_ID.get(id.trim().toLowerCase()) ?? null;
}

export function resolveActiveWallpaper(empresa, personal) {
  if (personal?.fondoImagen) return findWallpaper(personal.fondoImagen);
  // If the user explicitly chose a solid personal color (without a wallpaper), honor the solid color over company wallpaper.
  if (personal?.fondo) return null;
  if (empresa?.fondoImagen) return findWallpaper(empresa.fondoImagen);
  return null;
}
