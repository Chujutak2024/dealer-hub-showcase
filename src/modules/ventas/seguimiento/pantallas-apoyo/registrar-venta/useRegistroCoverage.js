import {useMemo} from 'react';
import {useQuery} from '@tanstack/react-query';
import {useAdminSession} from '../../../../../core/auth/adminSessionContext.js';
import {requestJson} from '../../../../../core/api/httpClient.js';
import {ubicacionesRegistro} from './domain/registroCoverage.js';

export function useRegistroCoverage(master){
  const {user}=useAdminSession();
  const query=useQuery({
    queryKey:['cobertura-registro',user.id],
    queryFn:({signal})=>requestJson('/api/v1/cobertura-delivery/ubicaciones-registro',{signal}),
    staleTime:30_000,
    refetchOnWindowFocus:true,
    refetchInterval:60_000,
  });
  // A previous backend version returns the same districts without their pickup addresses.
  const legacy=!!query.data&&!query.data.incluyeDireccionesRecojo&&query.data.distritos.some(zone=>zone.modalidad==='RECOJO');
  const detail=useQuery({
    queryKey:['cobertura-registro-detalle',user.id,query.data?.version],
    queryFn:({signal})=>requestJson('/api/v1/cobertura-delivery/zonas',{signal}),
    enabled:legacy,
    staleTime:Infinity,
  });
  const locations=useMemo(()=>ubicacionesRegistro(master,
    legacy&&detail.data?.version===query.data.version ? {distritos:detail.data.cobertura.zonas} : query.data
  ),[master,legacy,query.data,detail.data]);
  const loading=query.isPending||legacy&&detail.isPending;
  const versionChanged=legacy&&detail.data&&detail.data.version!==query.data.version;
  const error=query.error?.message||(legacy&&detail.error?.message)||
    (versionChanged?'El catálogo de cobertura cambió. Vuelve a cargarlo.':null)||
    (!loading&&!locations.length?'No hay ubicaciones con cobertura confirmada para registrar.':null);
  return {locations,loading,error,retry:()=>legacy&&detail.error?detail.refetch():query.refetch()};
}
