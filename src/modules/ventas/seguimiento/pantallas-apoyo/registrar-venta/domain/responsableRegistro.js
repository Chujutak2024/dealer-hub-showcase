// La sesión decide el responsable en alcance propio; la API vuelve a autorizar
// el ID recibido. Nunca inferir permisos del número de asesores del catálogo.
export function responsableRegistro(user) {
  const tipo = user?.alcances?.['ventas:crear']?.tipo;
  const permitido = user?.capacidades?.includes('ventas:crear') === true;
  const seleccionable = permitido && ['global', 'equipo'].includes(tipo);
  if (seleccionable) return { seleccionable: true, asesor: null, error: null };
  const asesor = user?.asesor;
  if (!permitido || tipo !== 'propio') {
    return { seleccionable: false, asesor: null, error: 'No pudimos validar tu permiso para registrar ventas. Actualiza tu sesión.' };
  }
  if (!asesor?.id || asesor.activo !== true) {
    return { seleccionable: false, asesor: null, error: 'Tu cuenta necesita un asesor activo vinculado para registrar ventas. Contacta a tu supervisora.' };
  }
  return { seleccionable: false, error: null, asesor: {
    id: asesor.id, nombre: asesor.nombreCompleto, equipo: asesor.equipoNombre, activo: true,
  } };
}

export function registroConResponsable(draft, responsable) {
  return responsable.seleccionable ? draft : { ...draft, asesorId: responsable.asesor?.id ?? '' };
}
