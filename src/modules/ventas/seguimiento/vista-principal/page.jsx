import { CrmLoadingTransition } from '../../../../core/ui/CrmLoadingTransition.jsx';
import { VentasSkeleton } from '../components/VentasSkeleton.jsx';
import { FigmaTablaSeguimiento } from './components/FigmaTablaSeguimiento.jsx';

export function VistaPrincipalView({ initialLoading, ...tableProps }) {
  return <CrmLoadingTransition loading={initialLoading} skeleton={<VentasSkeleton includeKpis={false} />}><FigmaTablaSeguimiento {...tableProps} /></CrmLoadingTransition>;
}
