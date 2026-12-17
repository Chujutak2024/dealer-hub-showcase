import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, RotateCcw } from 'lucide-react';
import { CrmPageHeader } from '../../core/ui/layout/CrmPageHeader.jsx';
import { CrmButton } from '../../core/ui/atoms/CrmButton.jsx';
import { CrmPageTransition } from '../../core/ui/CrmPageTransition.jsx';
import { FigmaKpiRow } from '../ventas/seguimiento/vista-principal/components/FigmaKpiRow.jsx';
import { useVentasQuery } from '../ventas/hooks/useVentasQueries.js';
import { ventasApi } from '../../core/api/ventasApi.js';
import { estadoId, periodoActualLima, proyectarConteosEstado } from '../ventas/domain/seguimientoModel.js';
import { routeTo } from '../../app/routes.js';
import './dashboard.css';

const formatCurrency = value =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 2 }).format(value || 0);

export function DashboardPage() {
  const navigate = useNavigate();
  const periodo = periodoActualLima();
  const ventasQuery = useVentasQuery('listarTodas', [{ mes: periodo, tipoOperacion: 'PORTABILIDAD' }]);
  const orders = useMemo(() => ventasQuery.data ?? [], [ventasQuery.data]);

  const metrics = useMemo(() => {
    const porEstado = {
      CREADA: 0, PENDIENTE: 0, EN_CAMINO: 0, ACTIVADA: 0, CANCELADA: 0,
    };
    const byTeam = new Map();
    const byCarrier = new Map();
    let activatedRevenue = 0;

    for (const order of orders) {
      const normalized = estadoId(order.estadoVenta);
      if (normalized && normalized in porEstado) porEstado[normalized] += 1;
      const team = order.asesorEquipo || 'Sin equipo';
      if (!byTeam.has(team)) byTeam.set(team, { team, total: 0, activadas: 0, enCurso: 0 });
      const t = byTeam.get(team);
      t.total += 1;
      if (normalized === 'ACTIVADA') {
        t.activadas += 1;
        activatedRevenue += Number(order.precioPlan || 0);
      } else if (normalized !== 'CANCELADA') {
        t.enCurso += 1;
      }

      const carrier = order.operadorCedente || 'OTRO';
      byCarrier.set(carrier, (byCarrier.get(carrier) || 0) + 1);
    }

    const total = orders.length;
    const projected = proyectarConteosEstado(porEstado);
    const resumen = {
      creadas: projected.CREADA,
      pendientes: projected.PENDIENTE,
      enCamino: projected.EN_CAMINO,
      activadas: projected.ACTIVADA,
      canceladas: projected.CANCELADA,
    };
    const activationRate = total ? Math.round((resumen.activadas / total) * 100) : 0;

    return {
      resumen,
      total,
      activationRate,
      activatedRevenue,
      teams: [...byTeam.values()].sort((a, b) => b.activadas - a.activadas || b.total - a.total),
      carriers: [...byCarrier.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      recent: orders.slice(0, 6),
    };
  }, [orders]);

  async function handleResetDemo() {
    await ventasApi.resetearDatosDemo();
  }

  return (
    <CrmPageTransition className="showcase-dashboard">
      <CrmPageHeader
        title="Dashboard de Portabilidad"
        subtitle={`Resumen operativo del periodo ${periodo} · Datos ficticios locales`}
        actions={
          <div className="showcase-dashboard-actions">
            <CrmButton onClick={handleResetDemo}>
              <RotateCcw size={15} aria-hidden="true" />
              Restaurar datos demo
            </CrmButton>
            <CrmButton onClick={() => navigate(routeTo('sales'))}>
              Ver seguimiento
              <ArrowRight size={15} aria-hidden="true" />
            </CrmButton>
            <CrmButton primary onClick={() => navigate(routeTo('register'))}>
              <Plus size={15} aria-hidden="true" />
              Registrar portabilidad
            </CrmButton>
          </div>
        }
      />

      <section className="showcase-dashboard-section" aria-label="Indicadores por estado">
        <FigmaKpiRow
          resumen={metrics.resumen}
          isLoading={ventasQuery.isPending}
          onSelectEstado={() => navigate(routeTo('sales'))}
        />
      </section>

      <section className="showcase-dashboard-highlights" aria-label="Resumen comercial">
        <article className="showcase-stat-card">
          <span className="showcase-stat-label">Órdenes de portabilidad</span>
          <strong className="showcase-stat-value">{metrics.total}</strong>
          <small>Registradas en el periodo actual</small>
        </article>
        <article className="showcase-stat-card">
          <span className="showcase-stat-label">Tasa de activación</span>
          <strong className="showcase-stat-value">{metrics.activationRate}%</strong>
          <small>{metrics.resumen.activadas ?? 0} líneas activadas</small>
        </article>
        <article className="showcase-stat-card">
          <span className="showcase-stat-label">Renta mensual activada</span>
          <strong className="showcase-stat-value">{formatCurrency(metrics.activatedRevenue)}</strong>
          <small>Suma de planes en estado Activada</small>
        </article>
      </section>

      <div className="showcase-dashboard-grid">
        <section className="showcase-panel" aria-labelledby="dash-teams-title">
          <header className="showcase-panel-head">
            <h2 id="dash-teams-title">Avance por equipo</h2>
            <span>{metrics.teams.length} equipos</span>
          </header>
          <div className="showcase-list">
            {metrics.teams.map(item => {
              const pct = item.total ? Math.round((item.activadas / item.total) * 100) : 0;
              return (
                <div key={item.team} className="showcase-team-row">
                  <div className="showcase-team-meta">
                    <strong>{item.team}</strong>
                    <span>{item.activadas} activadas · {item.enCurso} en curso · {item.total} total</span>
                  </div>
                  <div className="showcase-bar-track" aria-hidden="true">
                    <div className="showcase-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="showcase-team-pct">{pct}%</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="showcase-panel" aria-labelledby="dash-carriers-title">
          <header className="showcase-panel-head">
            <h2 id="dash-carriers-title">Operador de origen</h2>
            <span>Portabilidad</span>
          </header>
          <div className="showcase-list">
            {metrics.carriers.map(carrier => {
              const pct = metrics.total ? Math.round((carrier.count / metrics.total) * 100) : 0;
              return (
                <div key={carrier.name} className="showcase-carrier-row">
                  <strong>{carrier.name}</strong>
                  <div className="showcase-bar-track" aria-hidden="true">
                    <div className="showcase-bar-fill is-secondary" style={{ width: `${pct}%` }} />
                  </div>
                  <span>{carrier.count} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="showcase-panel" aria-labelledby="dash-recent-title">
        <header className="showcase-panel-head">
          <h2 id="dash-recent-title">Actividad reciente de Portabilidad</h2>
          <CrmButton onClick={() => navigate(routeTo('sales'))}>Abrir tabla completa</CrmButton>
        </header>
        <div className="showcase-recent-table-wrap">
          <table className="showcase-recent-table">
            <thead>
              <tr>
                <th>N.º orden</th>
                <th>Cliente</th>
                <th>Asesor</th>
                <th>Operador origen</th>
                <th>Plan</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {metrics.recent.map(order => (
                <tr key={order.id} onClick={() => navigate(routeTo('order', { id: order.id }))} style={{ cursor: 'pointer' }}>
                  <td className="is-mono">{order.numeroOrden}</td>
                  <td>{order.clienteNombre}</td>
                  <td>{order.asesorNombre}</td>
                  <td>{order.operadorCedente}</td>
                  <td>{order.nombrePlan}</td>
                  <td><span className={`showcase-pill is-${String(estadoId(order.estadoVenta) || '').toLowerCase()}`}>{estadoId(order.estadoVenta)?.replace('_', ' ') || order.estadoVenta}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </CrmPageTransition>
  );
}
