// Only fields accepted by EditarVentaRequest; identity stays in its dedicated flow.
export const TEXT_CELL_FIELDS = {
  comentario:{field:'observaciones',maxLength:2000}, observaciones:{field:'observaciones',maxLength:2000},
  contacto:{field:'telefonoContactoEntrega',numeric:true,maxLength:9},
  portar:{field:'telefonoPortar',numeric:true,maxLength:9},
  direccion:{field:'direccionEntrega',maxLength:300}, referencia:{field:'referenciaEntrega',maxLength:300},
};

const REVERSIBLE_FIELDS = new Set(['observaciones','telefonoContactoEntrega','telefonoPortar',
  'direccionEntrega','referenciaEntrega','planId','fechaEntrega','estadoVenta','operadorCedente','modalidad']);

export function inverseCellPatch(before, patch, after) {
  const inverse = {};
  for (const key of Object.keys(patch)) {
    if (['version','comentario','nombrePlan','precioPlan'].includes(key)) continue;
    if (!REVERSIBLE_FIELDS.has(key)) return null;
    // PATCH uses null as "keep current" for dates and plan, so it cannot clear them.
    if (['planId','fechaEntrega'].includes(key) && !before[key]) return null;
    inverse[key] = before[key] ?? '';
  }
  if (!Object.keys(inverse).length) return null;
  // Restoring a commercial state needs its own reason/date and explicit review.
  if (patch.estadoVenta && patch.estadoVenta !== before.estadoVenta) return null;
  // Keep the server's transition rules; an activation cannot be rolled back.
  if (inverse.estadoVenta && ((after.estadoVenta==='ACTIVO' && ['CREADA','PENDIENTE','ENVIADO'].includes(inverse.estadoVenta)) ||
      (after.estadoVenta==='CANCELADO' && inverse.estadoVenta==='ACTIVO'))) return null;
  return inverse;
}
