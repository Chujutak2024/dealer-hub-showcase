import { CrmMetricCard } from '../../../../../core/ui/layout/CrmMetricCard.jsx';

const cards = [
  { key: 'creadas', filterValue: 'CREADA', label: 'Orden Creada', tone: 'created' },
  { key: 'pendientes', filterValue: 'PENDIENTE', label: 'Pendiente', tone: 'pending' },
  { key: 'enCamino', filterValue: 'EN_CAMINO', label: 'En Camino', tone: 'delivery' },
  { key: 'activadas', filterValue: 'ACTIVADA', label: 'Activada', tone: 'active' },
  { key: 'canceladas', filterValue: 'CANCELADA', label: 'Cancelada', tone: 'cancelled' },
];

export function FigmaKpiRow({ resumen = {}, estadoFiltro = 'TODOS', onSelectEstado, isLoading = false, migration = false }) {
  return <div className="seguimiento-kpis" aria-label="Resumen de órdenes">
    {cards.filter(card => !migration || card.key !== 'enCamino').map((card) => {
      const selected = estadoFiltro === card.filterValue;
      const count = resumen[card.key] ?? 0;
      return <CrmMetricCard key={card.key} tone={card.tone} label={card.label} value={count} pressed={selected} loading={isLoading}
        className="seguimiento-kpi" copyClassName="seguimiento-kpi-copy" labelClassName="seguimiento-kpi-label" valueClassName="seguimiento-kpi-count"
        onClick={() => onSelectEstado?.(selected ? 'TODOS' : card.filterValue)} />;
    })}
  </div>;
}
