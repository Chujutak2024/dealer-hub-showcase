import { validarEdicionVenta } from '../../../../domain/ventaForm.js';
import { mapPresentationToEditarRequest } from '../../../../domain/mappers.js';

// Rechazos del PATCH de la orden que pertenecen a un campo del formulario (por details.field/motivo).
const CONTACTO_FIELDS = Object.freeze({
  'contactoOrden.telefono': 'clienteTelefono',
  'contactoOrden.correo': 'clienteCorreo',
  'contactoOrden.nombreCompleto': 'clienteNombre',
  'cliente.numeroDocumento': 'clienteNumeroDocumento',
  'cliente.tipoDocumento': 'clienteTipoDocumento',
});
const CONTACTO_MOTIVOS = Object.freeze({
  TELEFONO_INVALIDO: 'Escribe un teléfono de 6 a 20 dígitos.',
  CORREO_INVALIDO: 'Escribe un correo válido.',
  NOMBRE_INVALIDO: 'Escribe un nombre de hasta 200 caracteres.',
  DOCUMENTO_CLIENTE_NO_EDITABLE: 'El documento del titular no se cambia desde la orden.',
});
export function erroresCampoEdicion(err) {
  const list = Array.isArray(err?.details) ? err.details : err?.details ? [err.details] : [];
  const out = {};
  for (const item of list) {
    const key = CONTACTO_FIELDS[item?.field];
    if (key && CONTACTO_MOTIVOS[item?.motivo]) out[key] = CONTACTO_MOTIVOS[item.motivo];
  }
  return out;
}

/**
 * El PATCH ignora teléfono o correo vacíos (el dato no cambia), así que vaciarlos desde la orden
 * se avisa en el campo en vez de mostrar un guardado que no ocurrió.
 */
export function erroresContactoVacio(venta, form, changed = []) {
  const out = {};
  if (!venta?.contactoOrdenDisponible) return out;
  for (const [key, label] of [['clienteTelefono', 'el teléfono'], ['clienteCorreo', 'el correo']]) {
    if (changed.includes(key) && !String(form?.[key] ?? '').trim() && String(venta?.[key] ?? '').trim()) {
      out[key] = `No se puede dejar vacío ${label} de la orden; escribe el dato correcto.`;
    }
  }
  return out;
}

export const TAB_FIELDS = {
  Cliente: ['clienteNombre', 'clienteTipoDocumento', 'clienteNumeroDocumento', 'clienteTelefono', 'clienteCorreo'],
  Venta: ['operacion', 'planId', 'modalidad', 'operadorCedente', 'telefonoPortar'],
  Dirección: ['departamento', 'provincia', 'distrito', 'direccionEntrega', 'referenciaEntrega', 'fechaEntrega', 'franjaHoraria'],
  Cobranza: ['observaciones'],
};

/**
 * Lógica centralizada del flujo de guardado de la orden en el Drawer (DetalleOrdenPage).
 * Desacoplada del ciclo de vida de React para permitir pruebas unitarias y de integración rigurosas.
 *
 * Reglas de contrato:
 * 1. Valida únicamente los campos modificados (no bloquea por campos históricos faltantes).
 * 2. Si hay errores de validación, conmuta automáticamente a la pestaña correspondiente.
 * 3. En modo REST, no envía campos sin soporte en backend (como franjaHoraria). Si solo cambiaron esos, cancela el guardado.
 * 4. Envía PATCH parcial con versión estricta.
 * 5. Si ocurre conflicto 409 (VENTAS_CONCURRENCY_CONFLICT), preserva el borrador intacto y notifica conflicto.
 * 6. Tras un PATCH exitoso, realiza un GET independiente para confirmar persistencia real.
 * 7. Si el GET posterior falla o devuelve null, notifica advertencia de guardado pendiente de comprobación,
 *    SIN afirmar falsamente que se confirmó desde el servidor ni repetir la escritura.
 */
export async function ejecutarGuardadoDetalleOrden({
  id,
  venta,
  form,
  changed = [],
  catalogs = { planes: [], ubigeo: [] },
  tabFields = TAB_FIELDS,
  ventasApiInstance,
  setErrors = () => {},
  setTab = () => {},
  setBusy = () => {},
  setFailed = () => {},
  setConflict = () => {},
  setNotice = () => {},
  setVenta = () => {},
  setForm = () => {},
  formFromVenta = (v) => v,
  onUpdated = () => {},
}) {
  if (!changed.length) return { status: 'noop' };

  const nextErrors = { ...validarEdicionVenta(venta, form, changed, catalogs.planes, catalogs.ubigeo), ...erroresContactoVacio(venta, form, changed) };
  setErrors(nextErrors);
  if (Object.keys(nextErrors).length > 0) {
    const requiredTabs = Object.keys(tabFields).filter(t => tabFields[t].some(k => Object.keys(nextErrors).includes(k)));
    if (requiredTabs.length) setTab(requiredTabs[0]);
    return { status: 'validation_error', errors: nextErrors, tab: requiredTabs[0] };
  }

  setBusy(true);
  setFailed(false);
  setConflict(null);

  try {
    const payload = mapPresentationToEditarRequest(venta, form, changed);
    if (!payload) {
      setBusy(false);
      const notice = {
        type: 'warning',
        title: 'Sin cambios soportados',
        description: 'Los campos modificados no cuentan con soporte de persistencia en el servidor.',
      };
      setNotice(notice);
      return { status: 'no_supported_changes', notice };
    }

    const updated = await ventasApiInstance.actualizarVenta(id, payload);

    let reloaded = null;
    let verificationFailed = false;
    try {
      reloaded = await ventasApiInstance.obtenerVentaPorId(id);
    } catch {
      verificationFailed = true;
    }
    if (!reloaded || typeof reloaded !== 'object') {
      verificationFailed = true;
    }

    const finalRecord = (!verificationFailed && reloaded) ? reloaded : updated;
    setVenta(finalRecord);
    setForm(formFromVenta(finalRecord));

    if (verificationFailed) {
      const notice = {
        type: 'warning',
        title: 'Cambios guardados en el servidor',
        description: 'La orden se guardó exitosamente, pero la comprobación de lectura quedó pendiente.',
      };
      setNotice(notice);
      onUpdated(finalRecord);
      return { status: 'saved_warning', record: finalRecord, notice };
    }

    const notice = {
      type: 'success',
      title: 'Cambios guardados',
      description: 'La orden se actualizó y se confirmó desde el servidor.',
    };
    setNotice(notice);
    onUpdated(finalRecord);
    return { status: 'saved_confirmed', record: finalRecord, notice };
  } catch (err) {
    if (err?.status === 409 || err?.code === 'VENTAS_CONCURRENCY_CONFLICT') {
      const conflictData = {
        message: err.message || 'La venta fue modificada por otro usuario o proceso.',
        currentRecord: err.currentRecord || null,
      };
      setConflict(conflictData);
      return { status: 'conflict', error: err, conflictData };
    }
    const fieldErrors = erroresCampoEdicion(err);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      setTab('Cliente');
      return { status: 'validation_error', errors: fieldErrors, tab: 'Cliente', error: err };
    }
    setFailed(true);
    return { status: 'error', error: err };
  } finally {
    setBusy(false);
  }
}
