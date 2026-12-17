export const option = (value, label = value) => ({ value, label });
export function opcionesUbigeo(ubigeo, form, key) {
  const values = [...new Set(ubigeo.filter(u => (key === 'departamento' || u.departamento === form.departamento) && (key !== 'distrito' || u.provincia === form.provincia)).map(u => u[key]))];
  return [option('', 'Seleccionar'), ...values.map(v => option(v, v.charAt(0) + v.slice(1).toLowerCase()))];
}
