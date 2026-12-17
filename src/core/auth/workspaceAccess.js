// UI policy mirrors capabilities; resource ownership is always enforced by the API.
export const hasCapability=(user,code)=>user?.capacidades?.includes(code)===true;
const onlyOjt = user => user?.perfiles?.length > 0 && user.perfiles.every(p => (p.codigo ?? p.perfilCodigo) === 'OJT_TEMPORAL');
export const hasStaffCalendarAccess=user=>hasCapability(user,'personal:calendario:leer')&&!onlyOjt(user);
export const canReadCommercialGuide = user => hasCapability(user, 'ventas:leer') && !onlyOjt(user);
export const canManagePlans = user => hasCapability(user, 'seguridad:administrar');
export const canManageSaleTypes = user => canManagePlans(user) && user.alcances?.['seguridad:administrar']?.tipo === 'global';
export const canManageCommercialPolicies = user => hasCapability(user, 'personal:administrar')
  && user.alcances?.['personal:administrar']?.tipo === 'global';
export const canOpenBonuses = user => hasStaffCalendarAccess(user) &&
  hasCapability(user, 'personal:calendario:gestionar') && user.alcances?.['personal:calendario:gestionar']?.tipo === 'global';
export function canOpenRoute(user,route) {
  if(route.redirect)return true;
  if(route.page==='profile')return !!user?.id&&user.estado==='ACTIVO'&&user.vinculado===true;
  if(route.page==='dailyStaff')return hasStaffCalendarAccess(user);
  if(route.page==='operationPlans')return canManagePlans(user);
  if(route.page==='saleTypes'||route.page==='billingCycles')return canManageSaleTypes(user);
  if(route.page==='commercialPolicies')return canManageCommercialPolicies(user);
  if(route.page==='operationBonuses')return canOpenBonuses(user);
  if(route.page==='commercialGuide')return canReadCommercialGuide(user);
  const requirements={clients:'clientes:leer',access:'seguridad:administrar',staff:'personal:administrar',
    seguimiento:'ventas:leer',register:'ventas:crear',team:'asesores:leer',advisor:'asesores:leer',
    collections:'cobranzas:leer',coverage:'ventas:cobertura:leer'};
  if(route.id==='editOrder')return hasCapability(user,'ventas:editar');
  if(route.view==='ojt')return hasCapability(user,'personal:ojt:leer');
  return !!requirements[route.page]&&hasCapability(user,requirements[route.page]);
}
export const hasOperationalWorkspace=user=>hasCapability(user,'ventas:leer');
