import { groupDemoRows } from '../../modules/ventas/seguimiento/domain/seguimientoGroups.js';
import { getWorkspaceCache, normalizeQueryValue } from '../query/queryClient.js';
import { ESTADOS, filtrarVentas, ordenarVentas } from '../../modules/ventas/domain/seguimientoModel.js';
import { localRegistrationTime, tableDate } from '../../modules/ventas/domain/tablePresentation.js';
import { generarOrdenesSemilla, ASESORES_MOCK, PLANES_MOCK, UBIGEO_MOCK } from './mockData.js';
import { getConfiguredApiMode } from './httpClient.js';
const ventasRestAdapter = null; // REST adapter removed: the showcase always runs on local mocks.

// Almacén reactivo local con persistencia en sessionStorage para pruebas interactivas en modo DEMO
const STORAGE_KEY = 'dealerhub_seguimiento_ordenes_v4';

function getStore() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error leyendo almacén local', e);
  }
  const initial = generarOrdenesSemilla();
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch { /* Initial data remains readable if session storage is unavailable. */ }
  return initial;
}

function saveStore(ordenes) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ordenes));
  } catch { throw new Error('No se pudieron conservar los cambios locales.'); }
}

const ventasTransport = {
  async listarEquipos(options = {}) {
    if (getConfiguredApiMode() === 'rest') return ventasRestAdapter.listarEquipos(options);
    const groups = new Map();
    for (const a of ASESORES_MOCK) {
      const key = a.equipoId || a.equipo;
      if (!key) continue;
      if (!groups.has(key)) groups.set(key, { id: key, name: a.equipo, count: 0 });
      groups.get(key).count++;
    }
    return [...groups.values()].map(e => ({ id: e.id, name: e.name, detail: String(e.count) + ' asesores' }));
  },
  // 1. Listar ventas con filtrado y paginación
  async listarVentas(filters = {}, options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.listarVentas(filters, options);
    }
    const grouped = groupDemoRows(ordenarVentas(filtrarVentas(getStore(), filters), filters.criteriosOrden),filters.agrupacionConfig);
    const list = grouped.rows;
    const pageSize = Math.max(1, Number(filters.pageSize || 10));
    const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
    const page = Math.min(totalPages, Math.max(1, Number(filters.page || 1)));
    const start = (page - 1) * pageSize;
    const contextRows=filtrarVentas(getStore(),{...filters,estado:'TODOS'});
    const porEstado=Object.fromEntries(ESTADOS.map(s=>[s.value,contextRows.filter(v=>v.estadoVenta===s.value).length]));
    return { items: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages,
      summary: {porEstado,total:contextRows.length,...(grouped.groups?{groups:grouped.groups,groupBy:filters.agrupacionConfig.columna.toLowerCase()}:{})}, source: 'LOCAL' };
  },

  async listarTodas(filters = {}, options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.listarTodas(filters, options);
    }
    return groupDemoRows(ordenarVentas(filtrarVentas(getStore(), filters), filters.criteriosOrden),filters.agrupacionConfig).rows;
  },

  async obtenerSeleccion(ids = [], options = {}) {
    const selected = new Set(ids);
    if (getConfiguredApiMode() === 'rest') {
      const all = await ventasRestAdapter.listarTodas({}, options);
      return all.filter(v => selected.has(v.id));
    }
    return getStore().filter(v => !v.archivada && selected.has(v.id));
  },

  // 2. Obtener orden por ID o número de orden
  async obtenerVentaPorId(id, options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.obtenerVentaPorId(id, options);
    }
    const list = getStore();
    const found = list.find((o) => String(o.id) === String(id) || String(o.numeroOrden) === String(id));
    if (found) return found;
    return null;
  },

  // 3. Obtener historial cronológico de la orden
  async obtenerHistorial(id, options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.obtenerHistorial(id, options);
    }
    const v = await this.obtenerVentaPorId(id);
    return v?.actividad || [];
  },

  // 4. Obtener KPIs / Resumen agregado
  async obtenerResumen(filters = {}, options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.obtenerResumen(filters, options);
    }
    const list = filtrarVentas(getStore(), filters);
    return { total: list.length };
  },

  // 5. Catálogos
  async listarAsesores(options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.listarAsesores(options);
    }
    return ASESORES_MOCK;
  },

  async listarPlanes(options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.listarPlanes(options);
    }
    return PLANES_MOCK;
  },

  async listarUbigeo(options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.listarUbigeo(options);
    }
    return UBIGEO_MOCK;
  },

  async listarCatalogosMoviles(options = {}) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.listarCatalogosMoviles(options);
    }
    return {
      planes: PLANES_MOCK,
      ubigeo: UBIGEO_MOCK,
      modalidades: ['POSTPAGO', 'PREPAGO', 'CONTROL'],
      tiposOperacion: ['PORTABILIDAD', 'LINEA_NUEVA'],
      operadoresCedentes: ['NOVA', 'ANDINA', 'PACIFICA', 'ORBITA', 'OTRO'],
      estadosVenta: ESTADOS.map(state => state.value),
    };
  },

  // 6. Crear nueva orden en el transporte configurado
  async crearVenta(nuevaOrden) {
    if (getConfiguredApiMode() === 'rest') return ventasRestAdapter.crearVenta(nuevaOrden);
    const list = getStore();
    if (list.some(v => v.numeroOrden === nuevaOrden.numeroOrden)) throw new Error('Esta orden ya existe.');
    const id = 'ord-' + crypto.randomUUID();
    const registration = localRegistrationTime();
    const item = {
      ...nuevaOrden,
      id,
      numeroOrden: nuevaOrden.numeroOrden || String(Date.now()).slice(-8),
      numeroOrdenDisplay: nuevaOrden.numeroOrden || String(Date.now()).slice(-8),
      version: 1,
      ...registration,
      fechaCreacionDisplay: tableDate(registration.fechaCreacion).label,
      estadoVenta: nuevaOrden.estadoVenta || 'CREADA',
      pagoConfirmadoOperador: false,
      pagoConfirmadoManual: false,
      estadoCobranzaPrimerPago: 'PENDIENTE_PRIMER_PAGO',
    };
    list.unshift(item);
    saveStore(list);
    return item;
  },

  // 7. Actualizar orden existente
  async actualizarVenta(id, payload) {
    if (getConfiguredApiMode() === 'rest') {
      return await ventasRestAdapter.actualizarVenta(id, payload);
    }
    const list = getStore();
    const idx = list.findIndex((o) => String(o.id) === String(id) || String(o.numeroOrden) === String(id));
    if (idx >= 0) {
      if (payload.numeroOrden !== undefined) {
        if (!/^\d{1,12}$/.test(String(payload.numeroOrden))) throw new Error('El número de orden debe tener entre 1 y 12 dígitos.');
        if (list.some((venta, index) => index !== idx && String(venta.numeroOrden) === String(payload.numeroOrden))) {
          throw Object.assign(new Error('Ese número de orden ya existe.'), { code: 'ORDER_DUPLICATE' });
        }
      }
      // Desempaquetar cliente anidado para actualizar también las propiedades planas de presentación en modo demo
      const clienteProps = {};
      if (payload.cliente && typeof payload.cliente === 'object') {
        if (payload.cliente.nombreCompleto !== undefined) clienteProps.clienteNombre = payload.cliente.nombreCompleto;
        if (payload.cliente.telefonoPrincipal !== undefined) clienteProps.clienteTelefono = payload.cliente.telefonoPrincipal;
        if (payload.cliente.correo !== undefined) clienteProps.clienteCorreo = payload.cliente.correo;
        if (payload.cliente.tipoDocumento !== undefined) clienteProps.clienteTipoDocumento = payload.cliente.tipoDocumento;
        if (payload.cliente.numeroDocumento !== undefined) clienteProps.clienteNumeroDocumento = payload.cliente.numeroDocumento;
      }

      const updated = {
        ...list[idx],
        ...payload,
        ...clienteProps,
        ...(payload.numeroOrden !== undefined ? { numeroOrden: String(payload.numeroOrden), numeroOrdenDisplay: String(payload.numeroOrden) } : {}),
        ...(payload.tipoOperacion !== undefined ? { tipoOperacion: payload.tipoOperacion, operacion: payload.tipoOperacion } : {}),
        fechaActualizacion: new Date().toISOString(),
        version: (list[idx].version || 1) + 1,
      };
      list[idx] = updated;
      saveStore(list);
      return updated;
    }
    throw new Error('Orden no encontrada');
  },

  // 8. Archivar órdenes seleccionadas (modo local)
  async archivarVentas(ids = []) {
    const list = getStore();
    const idSet = new Set(ids.map(String));
    const filtered = list.map((o) => idSet.has(String(o.id)) ? { ...o, archivada: true } : o);
    saveStore(filtered);
    return filtered;
  },

  // 9. Restaurar datos semilla
  resetearDatosDemo() {
    sessionStorage.removeItem(STORAGE_KEY);
    return getStore();
  },
};

const readMethods = new Set(["listarVentas","listarTodas","obtenerVentaPorId","obtenerHistorial","obtenerResumen","listarEquipos","listarAsesores","listarPlanes","listarCatalogosMoviles","listarUbigeo"]);
const catalogMethods = new Set(['listarEquipos','listarAsesores','listarPlanes','listarUbigeo','listarCatalogosMoviles']);
const mutationMethods = new Set(['crearVenta','actualizarVenta','archivarVentas','resetearDatosDemo']);
export function ventasQueryOptions(method, args = [], identity = getWorkspaceCache()?.identity ?? 'local') {
  let queryArgs = args.length === 0 && (method === 'listarVentas' || method === 'obtenerResumen') ? [{}] : args;
  if (method === 'listarTodas') {
    const { page: _page, pageSize: _size, size: _legacySize, ...filters } = args[0] || {};
    queryArgs = [filters];
  }
  const normalized = queryArgs.map(value => {
    const result = normalizeQueryValue(value);
    if (result && !Array.isArray(result) && typeof result === 'object') for (const key of ['equipoIds','equipoNames','asesorIds','planIds']) if (Array.isArray(result[key])) result[key] = [...result[key]].sort();
    return result;
  });
  return {
    queryKey: ['workspace',identity,getConfiguredApiMode(),'ventas',catalogMethods.has(method)?'catalogs':'data',method,...normalized],
    queryFn: ({ signal }) => ventasTransport[method](...queryArgs, { signal }),
    staleTime: catalogMethods.has(method) ? 300_000 : 30_000,
  };
}
export async function invalidateVentasCache() {
  const workspace = getWorkspaceCache();
  if (workspace) await workspace.client.invalidateQueries({ queryKey: ['workspace',workspace.identity,getConfiguredApiMode(),'ventas','data'] });
}
// Legacy screens and hooks share exactly the same cache, not competing caches.
export const ventasApi = Object.fromEntries(Object.keys(ventasTransport).map(method => [method, async (...args) => {
  const workspace = getWorkspaceCache();
  if (readMethods.has(method) && workspace) return workspace.client.fetchQuery(ventasQueryOptions(method,args,workspace.identity));
  const result = await ventasTransport[method](...args);
  if (mutationMethods.has(method)) {
    const status = method === 'actualizarVenta' ? args[1]?.estadoVenta : method === 'crearVenta' ? args[0]?.estadoVenta : undefined;
    await Promise.all([
      invalidateVentasCache(),
      status && workspace?.client.invalidateQueries({ queryKey: [workspace.identity, 'cobranzas', 'bandeja'] }),
    ]);
  }
  return result;
}]));
