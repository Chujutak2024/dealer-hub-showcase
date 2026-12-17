import { prepararRegistroVenta, validarRegistroVenta } from './registroVenta.js';

const present = value => String(value ?? '').trim().length > 0;

// Presentation follows the existing registration validator; it never changes the write contract.
export function registroProgress(form, catalogs, reportedErrors = {}) {
  const validation = { ...validarRegistroVenta(prepararRegistroVenta(form), catalogs), ...reportedErrors };
  const migration = form.operacion === 'MIGRACION' ? catalogs.migration : null;
  const correoObligatorio = catalogs.correoObligatorio ?? migration?.correoObligatorio;
  const grabacionObligatoria = catalogs.grabacionObligatoria ?? migration?.grabacionObligatoria;
  const sections = [
    { id: 'registro-orden', label: 'Orden y plan', required: ['asesorId', 'numeroOrden',
      ...(migration ? ['linea', 'planActual', 'modalidadActual', ...(grabacionObligatoria ? ['referenciaGrabacion'] : [])]
        : [...(form.operacion === 'PORTABILIDAD' ? ['telefonoPortar', 'operadorCedente'] : []), 'modalidad']), 'planId',
      ...(catalogs.contactoObligatorio ? ['clienteTelefono'] : [])], optional: catalogs.contactoObligatorio ? [] : ['clienteTelefono'] },
    { id: 'registro-cliente', label: 'Cliente', required: ['clienteNombre', 'clienteNumeroDocumento',
      ...(correoObligatorio ? ['clienteCorreo'] : [])], optional: correoObligatorio ? [] : ['clienteCorreo'] },
    ...(!migration ? [{ id: 'registro-entrega', label: 'Entrega', required: ['fechaEntrega', 'franjaHoraria', 'departamento', 'provincia', 'distrito', 'direccionEntrega'], optional: ['referenciaEntrega'] }] : []),
    { id: 'registro-notas', label: 'Notas', required: [], optional: ['observaciones'] },
  ].map(section => {
    const missing = section.required.filter(key => !present(form[key]));
    const invalid = [...section.required, ...section.optional].filter(key => present(form[key]) && validation[key]);
    const completed = section.required.filter(key => present(form[key]) && !validation[key]).length;
    return { ...section, total: section.required.length, missing, invalid, completed,
      complete: !missing.length && !invalid.length && (section.required.length > 0 || section.optional.some(key => present(form[key]))) };
  });
  return { sections, total: sections.reduce((sum, section) => sum + section.total, 0),
    completed: sections.reduce((sum, section) => sum + section.completed, 0),
    missing: sections.flatMap(section => section.missing), invalid: sections.flatMap(section => section.invalid) };
}
