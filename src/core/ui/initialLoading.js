// Retained API for screens migrated incrementally. Network completion owns loading.
export function loadInitialData(loader) { return Promise.resolve().then(loader); }
