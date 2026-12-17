// Privacidad de clientes (ASA-12). Cuando un asesor registra una orden sobre un
// cliente de otro alcance, el backend envía el bloque `cliente` con id=null,
// fichaVisible=false y solo lo que se escribió en la orden (el resto null).
// Este módulo es el único punto que interpreta esa forma; nunca deduce la ficha.
export const DATOS_ESCRITOS_EN_ORDEN = 'Datos escritos en esta orden';

const text = value => (value === null || value === undefined ? '' : String(value).trim());

/** true salvo que el backend marque explícitamente la ficha como no visible. */
export function fichaClienteVisible(cliente) {
  if (!cliente || typeof cliente !== 'object') return true;
  return (cliente.fichaVisible ?? cliente.ficha_visible) !== false;
}

/** Normaliza el bloque cliente (camelCase o snake_case) sin convertir null en «null». */
export function clienteDeOrden(cliente) {
  const c = cliente && typeof cliente === 'object' ? cliente : {};
  const fichaVisible = fichaClienteVisible(c);
  const id = text(c.id);
  return {
    id: fichaVisible && id ? id : null,
    fichaVisible,
    tipoDocumento: text(c.tipoDocumento ?? c.tipo_documento),
    numeroDocumento: text(c.numeroDocumento ?? c.numero_documento),
    nombreCompleto: text(c.nombreCompleto ?? c.nombre_completo),
    telefonoPrincipal: text(c.telefonoPrincipal ?? c.telefono_principal),
    correo: text(c.correo),
  };
}
