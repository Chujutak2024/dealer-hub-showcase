export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const ESTADOS = [
  { id: 'CREADA', value: 'CREADA', label: 'Orden Creada', color: '#0073EA', dot: 'OrdenCreada' },
  { id: 'PENDIENTE', value: 'PENDIENTE', label: 'Pendiente', color: '#DEE4E9', dot: 'Pendiente' },
  { id: 'EN_CAMINO', value: 'ENVIADO', label: 'En Camino', color: '#FDAB3D', dot: 'EnCamino' },
  { id: 'ACTIVADA', value: 'ACTIVO', label: 'Activada', color: '#00CA72', dot: 'Activada' },
  { id: 'CANCELADA', value: 'CANCELADO', label: 'Cancelada', color: '#E2445C', dot: 'Cancelada' },
];

export function estadoId(value) {
  const text = String(value || '').trim().toUpperCase().replace(/\s+/g, '_');
  const aliases = {
    CREADA: 'CREADA', ORDEN_CREADA: 'CREADA', GENERADA: 'CREADA', PENDIENTE: 'PENDIENTE',
    ENVIADO: 'EN_CAMINO', EN_CAMINO: 'EN_CAMINO', ENTREGADO: 'EN_CAMINO',
    ACTIVO: 'ACTIVADA', ACTIVADA: 'ACTIVADA', CANCELADO: 'CANCELADA', CANCELADA: 'CANCELADA',
  };
  return aliases[text] ?? null;
}

export function proyectarConteosEstado(counts = {}) {
  const states = Object.fromEntries(ESTADOS.map(state => [state.id, 0]));
  for (const [value, count] of Object.entries(counts)) {
    const id = estadoId(value);
    const amount = Number(count) || 0;
    // Un resumen de un backend anterior puede incluir claves retiradas con cero.
    // Un conteo real desconocido requiere revisión, nunca una reclasificación.
    if (!id) {
      if (amount !== 0) throw new Error('Estado de venta no reconocido: ' + value);
      continue;
    }
    states[id] += amount;
  }
  return states;
}

export function fechaISO(value) {
  const text = String(value || '');
  const local = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const iso = local ? `${local[3]}-${local[2]}-${local[1]}` : text.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const date = new Date(iso + 'T12:00:00Z');
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso ? '' : iso;
}

export function periodoActualLima(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en', {
    timeZone: 'America/Lima', year: 'numeric', month: '2-digit',
  }).formatToParts(now).map(part => [part.type, part.value]));
  return MESES[Number(parts.month) - 1] + ' ' + parts.year;
}

export function periodo(value) {
  const [mes, year] = String(value).split(' ');
  const month = MESES.findIndex(m => m.toLowerCase() === mes?.toLowerCase() || (m === 'Septiembre' && mes?.toLowerCase() === 'setiembre'));
  return { month: month + 1, year: Number(year) };
}

export const CAMPOS = {
  creacion: 'fechaCreacion', asesor: 'asesorNombre', orden: 'numeroOrden', dni: 'clienteNumeroDocumento',
  estado: 'estadoVenta', comentario: 'comentario', contacto: 'clienteTelefono', portar: 'telefonoPortar',
  plan: 'nombrePlan', entrega: 'fechaEntrega', operador: 'operadorCedente', cliente: 'clienteNombre',
  modalidad: 'modalidad', correo: 'clienteCorreo', departamento: 'departamento', provincia: 'provincia',
  distrito: 'distrito', direccion: 'direccionEntrega', referencia: 'referenciaEntrega', franja: 'franjaHoraria',
  observaciones: 'observaciones', lineaMigrada: 'lineaMigrada', planAnterior: 'planAnterior',
  planDestino: 'nombrePlan', fechaCambio: 'fechaActivacion',
};

export function valorColumna(venta, id) {
  if (id === 'contacto') return String(venta.telefonoContactoEntrega || venta.clienteTelefono || '');
  if (id === 'estado') {
    const st = ESTADOS.find(e => e.id === estadoId(venta.estadoVenta));
    return st ? st.label : (venta.estadoVenta || '');
  }
  if (id === 'modalidad') {
    const mod = String(venta.modalidad || '').toUpperCase();
    if (mod === 'POSTPAGO') return 'Postpago';
    if (mod === 'CONTROL') return 'Control';
    if (mod === 'PREPAGO') return 'Prepago';
    return venta.modalidad || '';
  }
  return String(venta[CAMPOS[id]] ?? '');
}

const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function filtrarVentas(ventas, filters = {}) {
  const p = periodo(filters.mes);
  return ventas.filter(v => {
    if (v.archivada) return false;
    const fecha = fechaISO(v.fechaCreacion);
    if (filters.mes && p.month && (Number(fecha.slice(0, 4)) !== p.year || Number(fecha.slice(5, 7)) !== p.month)) return false;
    if (filters.fechaDesde && (!fecha || fecha < filters.fechaDesde)) return false;
    if (filters.fechaHasta && (!fecha || fecha > filters.fechaHasta)) return false;
    if (filters.asesorIds?.length && !filters.asesorIds.includes(v.asesorId)) return false;
    if (filters.asesorId && filters.asesorId !== 'TODOS' && v.asesorId !== filters.asesorId) return false;
    if (Array.isArray(filters.equipoIds) && !filters.equipoIds.includes(v.asesorEquipoId)) return false;
    if (Array.isArray(filters.equipoNames) && !filters.equipoNames.includes(v.asesorEquipo)) return false;
    if (filters.planIds?.length && !filters.planIds.includes(v.planId)) return false;
    if (filters.planId && filters.planId !== 'TODOS' && v.planId !== filters.planId) return false;
    if (filters.tipoOperacion === 'ALTAS_MOVILES' && normalize(v.tipoOperacion) === 'migracion') return false;
    if (filters.tipoOperacion && !['TODOS', 'ALTAS_MOVILES'].includes(filters.tipoOperacion)
      && normalize(v.tipoOperacion) !== normalize(filters.tipoOperacion)) return false;
    if (filters.operador && filters.operador !== 'TODOS' && normalize(v.operadorCedente) !== normalize(filters.operador)) return false;
    if (filters.modalidad && filters.modalidad !== 'TODOS' && filters.modalidad !== 'TODAS' && normalize(v.modalidad) !== normalize(filters.modalidad)) return false;
    const pagoConfirmado = estadoId(v.estadoVenta) === 'ACTIVADA' && (v.pagoConfirmadoOperador === true || v.pagoConfirmadoManual === true);
    if (filters.estadoCobranzaPrimerPago === 'CONFIRMADO' && !pagoConfirmado) return false;
    if (filters.estadoCobranzaPrimerPago === 'SIN_CONFIRMAR' && pagoConfirmado) return false;
    if (filters.estado && filters.estado !== 'TODOS' && estadoId(v.estadoVenta) !== estadoId(filters.estado)) return false;
    for (const key of ['departamento', 'provincia', 'distrito']) {
      if (filters[key] && filters[key] !== 'TODOS' && normalize(v[key]) !== normalize(filters[key])) return false;
    }
    for (const [id, values] of Object.entries(filters.columnFilters || {})) {
      if (values.length && !values.includes(valorColumna(v, id))) return false;
    }
    const q = normalize(filters.search).trim();
    return !q || (filters.searchCols || ['orden', 'dni', 'contacto', 'portar', 'correo']).some(id => normalize(valorColumna(v, id)).includes(q));
  });
}

export function ordenarVentas(ventas, criterios = [{ columna: 'creacion', direccion: 'DESC' }]) {
  return [...ventas].sort((a, b) => {
    for (const c of criterios) {
      if (c.columna === 'NINGUNO') continue;
      const va = ['creacion', 'entrega'].includes(c.columna) ? fechaISO(valorColumna(a, c.columna)) : valorColumna(a, c.columna);
      const vb = ['creacion', 'entrega'].includes(c.columna) ? fechaISO(valorColumna(b, c.columna)) : valorColumna(b, c.columna);
      const order = va.localeCompare(vb, 'es', { numeric: true });
      if (order) return c.direccion === 'DESC' ? -order : order;
    }
    return 0;
  });
}

export function seleccionarPagina(selected, ventas) {
  const next = new Set(selected);
  const all = ventas.length > 0 && ventas.every(v => next.has(v.id));
  ventas.forEach(v => { if (all) next.delete(v.id); else next.add(v.id); });
  return next;
}

export function filasExportacion(ventas, columnas, comentarios = true) {
  const fields = comentarios ? columnas : columnas.filter(c => c.id !== 'comentario');
  return [fields.map(c => c.label), ...ventas.map(v => fields.map(c => valorColumna(v, c.id)))];
}
