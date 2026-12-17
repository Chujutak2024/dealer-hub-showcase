// Fallos de carga de módulos emitidos por Vite y navegadores compatibles.
// Un 401/403 de la API nunca debe confundirse con una actualización del frontend.
export function isChunkLoadFailure(error) {
  const message = typeof error?.message === 'string' ? error.message : '';
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading (?:CSS )?chunk [\w-]+ failed|Unable to preload CSS/i.test(message);
}
