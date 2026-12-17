import { CrmTableState } from '../../../../../core/ui/tables/CrmTableState.jsx';
import { CrmButton } from '../../../../../core/ui/atoms/CrmButton.jsx';

export function SeguimientoTableState({ kind, mes, onRetry, onClear, onPeriod, onRegister }) {
  const error = kind === 'error', search = kind === 'search';
  return <CrmTableState kind={kind} title={error ? 'No pudimos cargar las órdenes' : search ? 'No encontramos órdenes' : 'No hay órdenes en este periodo'}
    actions={error ? <CrmButton primary onClick={onRetry}>Reintentar</CrmButton> :
      search ? <CrmButton primary onClick={onClear}>Limpiar búsqueda y filtros</CrmButton> :
      <><CrmButton onClick={onPeriod}>Cambiar periodo</CrmButton><CrmButton primary onClick={onRegister}>+ Registrar venta</CrmButton></>}>
    {error ? 'Intenta nuevamente. Tu búsqueda y tus filtros se conservan.' :
      search ? 'Revisa la búsqueda o limpia los filtros para ver más órdenes.' :
      `No hay ventas registradas en ${mes.toLowerCase().replace(' ', ' de ')}. Elige otro periodo o registra una venta.`}
  </CrmTableState>;
}
