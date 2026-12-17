// Nombres humanos para capacidades y secciones. El código de capacidad solo vive
// en error.code/details y en los logs; nunca se muestra en pantalla.
export const GENERIC_SECTION = 'esta sección';

const CAPABILITY_SECTIONS = {
  'seguridad:administrar': 'Accesos',
  'personal:administrar': 'Personal',
  'personal:ojt:leer': 'OJT',
  'personal:calendario:leer': 'Calendario laboral',
  'personal:calendario:gestionar': 'Calendario laboral',
  'ventas:leer': 'Ventas',
  'ventas:crear': 'Registrar venta',
  'ventas:editar': 'Editar orden',
  'ventas:exportar': 'Exportar ventas',
  'ventas:cambiar_estado': 'Cambiar estado de orden',
  'ventas:ojt:crear': 'Mi OJT',
  'ventas:cobertura:leer': 'Cobertura',
  'ventas:cobertura:sincronizar': 'Cobertura',
  'clientes:leer': 'Clientes',
  'clientes:editar': 'Clientes',
  'cobranzas:leer': 'Cobranzas',
  'cobranzas:gestionar': 'Cobranzas',
  'asesores:leer': 'Asesores',
};

const CAPABILITY_ACTIONS = {
  'seguridad:administrar': 'administrar accesos',
  'personal:administrar': 'administrar personal',
  'ventas:crear': 'registrar ventas',
  'ventas:editar': 'editar ventas',
  'ventas:exportar': 'exportar ventas',
  'ventas:cambiar_estado': 'cambiar el estado de las órdenes',
  'ventas:cobertura:sincronizar': 'sincronizar la cobertura',
  'clientes:editar': 'editar clientes',
  'cobranzas:gestionar': 'gestionar cobranzas',
  'personal:calendario:gestionar': 'gestionar el calendario laboral',
};

const ROUTE_SECTIONS = {
  clients: 'Clientes', access: 'Accesos', staff: 'Personal', seguimiento: 'Ventas', team: 'Equipos',
  advisor: 'Asesores', collections: 'Cobranzas', coverage: 'Cobertura', operationPlans: 'Planes',
  operationBonuses: 'Bonos', commercialGuide: 'Guía comercial', commercialPolicies: 'Políticas comerciales', dailyStaff: 'Calendario laboral', profile: 'Mi perfil',
};
const ROUTE_ID_SECTIONS = { register: 'Registrar venta', editOrder: 'Editar orden', order: 'Ventas', staffOjt: 'OJT', staffSummary: 'Personal', staffSchedule: 'Asistencias', staffCalendar: 'Calendario laboral' };

const CAPABILITY_CODE = /\b[a-z_]+(?::[a-z_]+)+\b/i;

export function sectionNameForCapability(code) {
  return CAPABILITY_SECTIONS[String(code ?? '').trim()] ?? GENERIC_SECTION;
}

export function sectionNameForRoute(route) {
  if (!route) return GENERIC_SECTION;
  if (route.view === 'ojt') return 'OJT';
  return ROUTE_ID_SECTIONS[route.id] ?? ROUTE_SECTIONS[route.page] ?? GENERIC_SECTION;
}

const SECTION_BY_PATH = [
  ['/personal/accesos', 'Accesos'], ['/personal/ojt', 'OJT'], ['/personal/calendario', 'Calendario laboral'],
  ['/personal/asistencias', 'Asistencias'], ['/personal', 'Personal'], ['/ventas/registrar', 'Registrar venta'],
  ['/ventas', 'Ventas'], ['/cobranzas', 'Cobranzas'], ['/cobertura', 'Cobertura'], ['/clientes', 'Clientes'],
  ['/operaciones/planes', 'Planes'], ['/operaciones/bonos', 'Bonos'], ['/perfil', 'Mi perfil'], ['/mi-ojt', 'Mi OJT'],
  ['/operaciones/guia-comercial', 'Guía comercial'],
];
export function sectionNameForPath(path) {
  const pathname = String(path ?? '').split(/[?#]/)[0];
  const match = SECTION_BY_PATH.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix + '/'));
  return match ? match[1] : null;
}

/** Texto de la pantalla completa de acceso denegado (redacción de Critiquito). */
export function accessDeniedCopy({ section, profile } = {}) {
  const name = section && section !== GENERIC_SECTION ? section : null;
  const profileName = typeof profile === 'string' && profile.trim() && profile !== 'Sin perfil asignado' && !profile.includes('·') ? profile.trim() : null;
  return {
    title: name ? `No tienes acceso a ${name}` : `No tienes acceso a ${GENERIC_SECTION}`,
    description: `${profileName ? `Tu perfil de ${profileName}` : 'Tu perfil'} no incluye esta sección. Si la necesitas, pídele acceso a un administrador.`,
    actionLabel: 'Volver al inicio',
  };
}

/** Mensaje para un 403 de una acción dentro de una pantalla, sin el código interno. */
export function capabilityDeniedMessage(code) {
  const action = CAPABILITY_ACTIONS[String(code ?? '').trim()];
  if (action) return `Tu perfil no permite ${action}. Si lo necesitas, pídele acceso a un administrador.`;
  const section = sectionNameForCapability(code);
  return section === GENERIC_SECTION
    ? 'Tu perfil no permite hacer esta operación. Si la necesitas, pídele acceso a un administrador.'
    : `Tu perfil no permite usar ${section}. Si lo necesitas, pídele acceso a un administrador.`;
}

// Mensajes del backend redactados con «usted»; se muestran tuteados (Critiquito #3).
const TU_MESSAGES = [
  [/^No tiene permisos para crear ventas a nombre de otro asesor\.?$/i, 'Solo puedes registrar ventas a tu nombre.'],
  [/^No tiene permisos para acceder a esta venta\.?$/i, 'No tienes acceso a esta venta.'],
  [/^No tiene permisos para acceder a esta orden\.?$/i, 'No tienes acceso a esta orden.'],
  [/^No tiene autorización para consultar los datos de este cliente sin ventas propias asociadas\.?$/i, 'Solo puedes ver clientes con ventas tuyas.'],
  [/^Tu acceso al CRM no está activo\.?$/i, 'Tu acceso al CRM está suspendido. Habla con un administrador para reactivarlo.'],
];

/**
 * Convierte un mensaje de error de API en texto de pantalla: tuteo y sin códigos
 * de capacidad. Devuelve el mensaje original cuando no hay nada que corregir.
 */
export function friendlyApiMessage(message, { status, details } = {}) {
  const text = typeof message === 'string' ? message.trim() : '';
  for (const [pattern, replacement] of TU_MESSAGES) if (pattern.test(text)) return replacement;
  const detailCode = details && !Array.isArray(details) ? (details.capacidad ?? details.capability ?? details.requiredCapability) : null;
  if (status === 403 && (detailCode || /capacidad/i.test(text) || CAPABILITY_CODE.test(text))) {
    const code = detailCode ?? text.match(CAPABILITY_CODE)?.[0];
    return capabilityDeniedMessage(code);
  }
  if (/^No tiene (permisos?|autorización)\b/i.test(text)) return 'No tienes permiso para hacer esta operación.';
  return text;
}
