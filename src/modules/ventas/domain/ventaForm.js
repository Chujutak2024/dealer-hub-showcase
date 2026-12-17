import { fechaISO } from './seguimientoModel.js';
import { validarCorreo, validarDocumento } from '../../../shared/utils/validation.js';
export { validarDocumento };
export const FRANJAS = ['09:00–12:00', '12:00–16:00', '16:00–19:00', '19:00–22:00'];
export const FORM_DEFAULTS = {
  numeroOrden: '', telefonoPortar: '', operadorCedente: 'NOVA', modalidad: 'POSTPAGO', planId: '',
  operacion: 'PORTABILIDAD', clienteNombre: '', clienteTipoDocumento: 'DNI', clienteNumeroDocumento: '',
  clienteTelefono: '', clienteCorreo: '', fechaEntrega: new Date().toISOString().slice(0, 10), franjaHoraria: '',
  departamento: '', provincia: '', distrito: '', direccionEntrega: '', referenciaEntrega: '', observaciones: '',
};
export function formFromVenta(v) {
  return Object.fromEntries(Object.entries(FORM_DEFAULTS).map(([key, initial]) => [key, key === 'fechaEntrega' ? fechaISO(v[key]) : key === 'operacion' ? v.operacion || v.tipoOperacion || 'PORTABILIDAD' : v[key] ?? initial]));
}
export const CEDENTES_VALIDOS = ['NOVA', 'ANDINA', 'PACIFICA', 'ORBITA', 'OTRO'];
export const MODALIDADES_VALIDAS = ['CONTROL', 'POSTPAGO', 'PREPAGO'];
export const OPERACIONES_VALIDAS = ['PORTABILIDAD', 'LINEA_NUEVA', 'MIGRACION', 'RENOVACION'];

export function validarCliente(f) {
  const errors = {};
  if (!f.clienteNombre?.trim()) errors.clienteNombre = 'El nombre completo no puede estar vacío.';
  const docErr = validarDocumento(f.clienteTipoDocumento, f.clienteNumeroDocumento);
  if (docErr) errors.clienteNumeroDocumento = docErr;
  // Teléfono y correo del cliente son opcionales (contrato ASA-12); si se escriben, se validan.
  const telefono = String(f.clienteTelefono || '').trim();
  if (telefono && !/^\d{6,20}$/.test(telefono)) errors.clienteTelefono = 'Debe contener entre 6 y 20 dígitos numéricos.';
  const mailError = f.clienteCorreo && validarCorreo(f.clienteCorreo);
  if (mailError) errors.clienteCorreo = mailError;
  return errors;
}

export function validarVenta(f, planes, ubigeo, registro = true) {
  const errors = validarCliente(f);
  if (registro && !/^\d{1,12}$/.test(f.numeroOrden)) errors.numeroOrden = 'Ingresa entre 1 y 12 dígitos, sin letras ni símbolos.';
  if (f.operacion === 'PORTABILIDAD' && !/^9\d{8}$/.test(f.telefonoPortar)) errors.telefonoPortar = 'Debe tener 9 dígitos y empezar con 9.';
  if (f.operacion === 'PORTABILIDAD' && !CEDENTES_VALIDOS.includes(String(f.operadorCedente || '').toUpperCase())) errors.operadorCedente = 'Selecciona un operador de origen válido.';
  if (!MODALIDADES_VALIDAS.includes(f.modalidad)) errors.modalidad = 'Selecciona una modalidad válida (Control, Postpago o Prepago).';
  if (!planes.some(p => p.id === f.planId)) errors.planId = 'Selecciona un plan.';
  if (!fechaISO(f.fechaEntrega)) errors.fechaEntrega = 'Selecciona una fecha de entrega válida.';
  if (!f.franjaHoraria || (registro && !FRANJAS.includes(f.franjaHoraria))) errors.franjaHoraria = 'Selecciona una franja horaria.';
  for (const key of ['departamento', 'provincia', 'distrito']) {
    if (!f[key] || !ubigeo.some(u => u[key] === f[key] && (key === 'departamento' || u.departamento === f.departamento) && (key !== 'distrito' || u.provincia === f.provincia))) errors[key] = 'Selecciona ' + (key === 'departamento' ? 'un departamento.' : key === 'provincia' ? 'una provincia.' : 'un distrito.');
  }
  if (!f.direccionEntrega.trim()) errors.direccionEntrega = 'Ingresa la dirección de entrega.';
  return errors;
}

/**
 * Valida EXCLUSIVAMENTE los campos modificados y sus dependencias directas en la edición.
 * Los campos históricos ausentes o no editados no bloquean el guardado.
 */
export function validarEdicionVenta(original, form, changed = [], planes = [], ubigeo = []) {
  const errors = {};
  const changedSet = new Set(changed);

  if (changedSet.has('clienteNumeroDocumento') && form.clienteNumeroDocumento !== original.clienteNumeroDocumento) {
    errors.clienteNumeroDocumento = 'El número de documento no se puede modificar desde este formulario.';
  }

  if (changedSet.has('clienteNombre') && !String(form.clienteNombre || '').trim()) {
    errors.clienteNombre = 'El nombre completo no puede estar vacío.';
  }

  if (changedSet.has('clienteTipoDocumento')) {
    const errDoc = validarDocumento(form.clienteTipoDocumento, original.clienteNumeroDocumento);
    if (errDoc) errors.clienteTipoDocumento = errDoc;
  }

  if (changedSet.has('clienteTelefono')) {
    const tel = String(form.clienteTelefono || '').trim();
    if (tel && !/^\d{6,20}$/.test(tel)) {
      errors.clienteTelefono = 'Debe contener entre 6 y 20 dígitos numéricos.';
    }
  }

  if (changedSet.has('clienteCorreo')) {
    const mail = String(form.clienteCorreo || '').trim();
    const mailError = mail && validarCorreo(mail);
    if (mailError) errors.clienteCorreo = mailError;
  }

  if (changedSet.has('planId') && planes.length > 0) {
    if (!planes.some(p => String(p.id) === String(form.planId))) {
      errors.planId = 'Selecciona un plan disponible.';
    }
  }

  if (changedSet.has('modalidad')) {
    if (!MODALIDADES_VALIDAS.includes(form.modalidad)) {
      errors.modalidad = 'Selecciona una modalidad válida (Control, Postpago o Prepago).';
    }
  }

  const opEfectiva = form.operacion || form.tipoOperacion || original.tipoOperacion;
  if (changedSet.has('operacion') || changedSet.has('tipoOperacion')) {
    if (!OPERACIONES_VALIDAS.includes(opEfectiva)) {
      errors.operacion = 'Selecciona un tipo de operación válido.';
    }
  }

  if (opEfectiva === 'PORTABILIDAD' && (changedSet.has('operacion') || changedSet.has('tipoOperacion') || changedSet.has('telefonoPortar') || changedSet.has('operadorCedente'))) {
    if (!/^9\d{8}$/.test(String(form.telefonoPortar || ''))) {
      errors.telefonoPortar = 'El número a portar debe tener 9 dígitos y empezar con 9.';
    }
    const cedente = String(form.operadorCedente || '').toUpperCase();
    if (!CEDENTES_VALIDOS.includes(cedente)) {
      errors.operadorCedente = 'Selecciona un operador de origen válido.';
    }
  }

  if (changedSet.has('fechaEntrega')) {
    if (form.fechaEntrega) {
      const iso = fechaISO(form.fechaEntrega);
      if (!iso) {
        errors.fechaEntrega = 'Selecciona una fecha de entrega válida de calendario.';
      }
    }
  }

  const ubicacionKeys = ['departamento', 'provincia', 'distrito'];
  const hasUbicacionChanges = ubicacionKeys.some(k => changedSet.has(k));
  if (hasUbicacionChanges && ubigeo.length > 0) {
    if (form.departamento && !ubigeo.some(u => u.departamento === form.departamento)) {
      errors.departamento = 'Selecciona un departamento válido.';
    }
    if (form.provincia && !ubigeo.some(u => u.departamento === form.departamento && u.provincia === form.provincia)) {
      errors.provincia = 'Selecciona una provincia válida para el departamento.';
    }
    if (form.distrito && !ubigeo.some(u => u.departamento === form.departamento && u.provincia === form.provincia && u.distrito === form.distrito)) {
      errors.distrito = 'Selecciona un distrito válido.';
    }
  }

  if (changedSet.has('direccionEntrega') && !String(form.direccionEntrega || '').trim()) {
    errors.direccionEntrega = 'Ingresa la dirección de entrega.';
  }

  return errors;
}
export const PLANTILLA = `N° de Orden:
N° a Portar:
Operador:
Modalidad:
Plan:
Nombre del Cliente:
DNI:
N° de Contacto:
Correo:
Departamento:
Provincia:
Distrito:
Dirección:
Referencia:
Franja horaria:
Fecha de entrega: [dd/mm/aaaa]
Observaciones:`;
const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase();
export function completarPlantilla(text, current, planes, ubigeo, normalizarCampo = (_key, value) => value) {
  const labels = { ndeorden: 'numeroOrden', nodeorden: 'numeroOrden', orden: 'numeroOrden', noaportar: 'telefonoPortar', naportar: 'telefonoPortar', operador: 'operadorCedente',
    modalidad: 'modalidad', plan: 'planId', nombredelcliente: 'clienteNombre', nombre: 'clienteNombre', dni: 'clienteNumeroDocumento',
    ndecontacto: 'clienteTelefono', nodecontacto: 'clienteTelefono', contacto: 'clienteTelefono', correo: 'clienteCorreo', departamento: 'departamento', provincia: 'provincia',
    distrito: 'distrito', direccion: 'direccionEntrega', referencia: 'referenciaEntrega', franjahoraria: 'franjaHoraria', fechadeentrega: 'fechaEntrega', observaciones: 'observaciones' };
  const values = {}, rejected = [];
  for (const line of text.split(/\r?\n/)) {
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    const key = labels[normalize(line.slice(0, colon))];
    let value = line.slice(colon + 1).trim();
    if (!key || !value) continue;
    value = normalizarCampo(key, value);
    if (key === 'planId') value = planes.find(p => normalize(p.nombre) === normalize(value))?.id || '';
    if (key === 'modalidad') value = normalize(value) === 'control' ? 'CONTROL' : normalize(value) === 'postpago' ? 'POSTPAGO' : normalize(value) === 'prepago' ? 'PREPAGO' : '';
    if (key === 'operadorCedente') value = value.toUpperCase();
    if (key === 'fechaEntrega') value = fechaISO(value);
    if (key === 'franjaHoraria') value = FRANJAS.find(f => normalize(f) === normalize(value)) || '';
    // Resolver la jerarquía después de leer todas las líneas; el orden del pegado
    // no debe elegir el primer distrito homónimo de otro departamento.
    const invalid = !value || (key === 'numeroOrden' && !/^\d{1,12}$/.test(value)) ||
      (['telefonoPortar', 'clienteTelefono'].includes(key) && !/^9\d{8}$/.test(value)) ||
      (key === 'clienteNumeroDocumento' && !/^\d{8}$/.test(value)) ||
        (key === 'clienteCorreo' && validarCorreo(value)) ||
      (key === 'operadorCedente' && !CEDENTES_VALIDOS.includes(value));
    if (invalid) rejected.push(key); else values[key] = value;
  }
  for (const key of ['departamento', 'provincia', 'distrito']) {
    if (!values[key]) continue;
    const merged = { ...current, ...values };
    const matches = ubigeo.filter(u => normalize(u[key]) === normalize(values[key]) &&
      (key === 'departamento' || u.departamento === merged.departamento) &&
      (key !== 'distrito' || u.provincia === merged.provincia));
    const names = [...new Set(matches.map(u => u[key]))];
    if (names.length === 1) values[key] = names[0];
    else { delete values[key]; rejected.push(key); }
  }
  const merged = { ...current, ...values };
  if (values.departamento && values.departamento !== current.departamento) {
    if (!values.provincia) { values.provincia = ''; merged.provincia = ''; }
    if (!values.distrito) values.distrito = '';
  }
  if (values.provincia && values.provincia !== current.provincia && !values.distrito) values.distrito = '';
  for (const key of ['provincia', 'distrito']) {
    if (values[key] && !ubigeo.some(u => u[key] === values[key] && u.departamento === merged.departamento && (key !== 'distrito' || u.provincia === merged.provincia))) { delete values[key]; rejected.push(key); }
  }
  return { values, rejected };
}
