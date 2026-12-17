import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ventasQueryOptions } from '../../../core/api/ventasApi.js';
import { useAdminSession } from '../../../core/auth/adminSessionContext.js';
export function useVentasQuery(method, args = [], options = {}) {
  const { user } = useAdminSession();
  return useQuery({ ...ventasQueryOptions(method,args,user.id), ...(method==='listarVentas'||method==='listarTodas'?{placeholderData:keepPreviousData}:{}), ...options });
}
export function useVentasCatalogs({asesoresEnabled=true,enabled=true,planesOptions}={}) {
  const asesores = useVentasQuery('listarAsesores',[],{enabled:enabled&&asesoresEnabled});
  const planes = useVentasQuery('listarPlanes',[],{enabled,...planesOptions});
  const ubigeo = useVentasQuery('listarUbigeo',[],{enabled});
  const queries = { ...(asesoresEnabled?{asesores}:{}), planes, ubigeo };
  return {
    asesores: asesores.data ?? [], planes: planes.data ?? [], ubigeo: ubigeo.data ?? [],
    catalogsLoading: Object.values(queries).some(query => query.isPending),
    catalogStatus: Object.fromEntries(Object.entries(queries).map(([name,query]) => [name,{loading:query.isPending,refreshing:query.isFetching,error:query.error?.message??null}])),
    retryCatalog: name => queries[name]?.refetch({cancelRefetch:false}),
  };
}
