import { useNavigate } from 'react-router-dom';
import { useDetailNavigation } from '../../../app/useDetailNavigation.js';
import { routeTo } from '../../../app/routes.js';
import { CrmPersonChip } from '../../../core/ui/people/CrmPersonChip.jsx';
import { groups } from '../constants/ventasDemo.js';
export function AdvisorIdentity({ advisor, name = advisor?.nombre || advisor?.name, live = false, period, ...props }) {
  const navigate = useNavigate();
  const { openDetail } = useDetailNavigation('advisor');
  const query = live ? { source: 'live', ...(period ? { mes: period } : {}) } : undefined;
  const detail = advisor?.equipo || advisor?.grupo || (!live && groups.find(group => group.id === advisor?.group)?.name);
  return <CrmPersonChip name={name} initials={advisor?.initials || advisor?.avatar} detail={detail} role={advisor ? advisor.management ? 'Encargado' : 'Asesor' : undefined} status={advisor?.status || advisor?.estado} onFilter={advisor?.id && !advisor.management ? () => navigate(routeTo('sales', {}, { asesor:advisor.id })) : undefined} onPerformance={advisor?.id && !advisor.management ? () => openDetail('advisor', { id: advisor.id }, query) : undefined} {...props} />;
}
