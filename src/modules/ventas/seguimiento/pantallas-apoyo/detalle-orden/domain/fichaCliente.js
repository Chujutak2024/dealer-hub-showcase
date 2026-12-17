const fields = [
  ['nombreCompleto', 'clienteNombre', 'Nombre en la ficha'],
  ['telefono', 'clienteTelefono', 'Teléfono en la ficha'],
  ['correo', 'clienteCorreo', 'Correo en la ficha'],
];

function comparable(value, field) {
  const text = String(value ?? '').trim();
  if (field === 'telefono') return text.replace(/[\s().-]/g, '').replace(/^\+51(?=9\d{8}$)/, '');
  return text.replace(/\s+/g, ' ').toLocaleLowerCase('es');
}

export function diferenciasFichaCliente(venta) {
  if (!venta.puedeVerCliente || !venta.fichaCliente) return [];
  return fields.flatMap(([field, orderField, label]) => {
    const value = String(venta.fichaCliente[field] ?? '').trim();
    return value && comparable(value, field) !== comparable(venta[orderField], field) ? [{ field, label, value }] : [];
  });
}
