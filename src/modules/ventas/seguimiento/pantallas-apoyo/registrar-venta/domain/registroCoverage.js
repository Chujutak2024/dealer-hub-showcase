import {districts, normalize} from '../../../../cobertura/model.js';
import { REGISTRO_TEXT_LIMITS } from './registroInputs.js';

// Reuse Coverage's district classification; local-only/conflicting rows are not a positive district.
export function ubicacionesRegistro(master,coverage){
  return districts(master,coverage?.distritos??[]).filter(row=>['DELIVERY','RECOJO'].includes(row.modo));
}

export const RECOJO_MANUAL = 'recojo-manual';

export function resolverRecojo(locations, form, selected) {
  const location = locations.find(row => row.departamento === form.departamento &&
    row.provincia === form.provincia && row.distrito === form.distrito);
  const points = new Map();
  let manual = false;
  for (const zone of location?.opciones ?? []) {
    if (zone.localidad || zone.modalidad !== 'RECOJO') continue;
    const address = zone.direccion?.trim();
    if (!address || address.length > REGISTRO_TEXT_LIMITS.direccionEntrega || /^[-–—\s]+$/.test(address) ||
        ['SIN DIRECCION', 'POR CONFIRMAR', 'N/A'].includes(normalize(address))) {
      manual = true;
    } else if (!points.has(normalize(address))) {
      points.set(normalize(address), address);
    }
  }
  const addresses = [...points.values()];
  const pickupOnly = location?.modo === 'RECOJO';
  const choices = manual ? [...addresses, RECOJO_MANUAL] : addresses;
  const showPicker = pickupOnly ? choices.length > 1 : choices.length > 0;
  const selection = choices.includes(selected) ? selected : '';
  const point = selection || (pickupOnly && choices.length === 1 ? choices[0] : '');
  return {
    addresses,
    manual,
    pickupOnly,
    showPicker,
    selection,
    address: point === RECOJO_MANUAL ? '' : point,
    isPickup: pickupOnly || Boolean(point),
    needsSelection: pickupOnly && showPicker && !selection,
  };
}
