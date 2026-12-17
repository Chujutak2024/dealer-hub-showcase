import { CrmPersonChip } from '../../../../../core/ui/people/CrmPersonChip.jsx';
export function SeguimientoAdvisorChip({ name, advisor, nickname, display }) {
  return <CrmPersonChip name={name} nickname={nickname || advisor?.nombreClave || advisor?.alias} showNickname displayMode={display}
    detail={advisor?.equipo} role="Asesor" status={advisor?.estado} initials={advisor?.avatar} externalMenu />;
}
