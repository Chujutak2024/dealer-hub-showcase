import { CrmSkeleton as Shape } from '../../../../core/ui/CrmSkeleton.jsx';

const items = count => Array.from({ length: count }, (_, i) => i);
function Rows({ count = 5, columns = 6, avatar = false }) {
  return <div className="sales-skeleton-rows">{items(count).map(row => <div className="sales-skeleton-row" style={{ '--skeleton-columns': columns }} key={row}>
    {items(columns).map(col => <Shape key={col} circle={avatar && col === 0} width={avatar && col === 0 ? 28 : col === 1 ? '75%' : '60%'} height={avatar && col === 0 ? 28 : 10} />)}
  </div>)}</div>;
}
function Heading() { return <div className="sales-skeleton-heading"><Shape width="45%" height={14} /><Shape width={52} height={18} /></div>; }
function Kpis() {
  return <div className="seguimiento-kpis">{items(5).map(i => <article className="seguimiento-kpi" key={i}>
    <Shape circle width={44} height={44} /><div className="sales-skeleton-copy"><Shape width={38} height={24} /><Shape width={100} height={11} /></div>
  </article>)}</div>;
}
function Table() {
  return <div className="sales-skeleton-table"><Rows count={1} columns={7} /><Rows count={6} columns={7} avatar /><div className="sales-skeleton-heading sales-skeleton-pagination"><Shape width={110} height={25} /><Shape width={85} height={25} /></div></div>;
}
function Fields({ count = 4 }) {
  return <div className="venta-grid sales-skeleton-fields">{items(count).map(i => <div className="sales-skeleton-field" key={i}><Shape width="45%" height={10} /><Shape width="100%" height={32} /></div>)}</div>;
}
function Registration() { return <>{[6, 3, 7].map((count, i) => <section className="venta-card" key={i}><Heading /><Fields count={count} /></section>)}<section className="venta-card"><Heading /><Shape width="100%" height={72} /></section></>; }
function Detail() { return <div className="venta-detail-body sales-skeleton-detail"><section className="venta-detail-card"><Heading /><div className="sales-skeleton-profile"><Shape circle width={52} height={52} /><Shape width="65%" height={32} /></div><Fields count={4} /></section><aside className="venta-detail-card"><Heading /><Shape width="100%" height={72} /><div className="sales-skeleton-heading"><Shape width={65} height={28} /><Shape width={80} height={28} /></div><Rows count={3} columns={3} avatar /></aside></div>; }
function Team() { return <><article className="team-week-card"><div className="sales-skeleton-week">{items(7).map(i => <div key={i}><Shape width={28} height={10} /><Shape width={20} height={24} /><Shape circle width={24} height={24} /></div>)}</div></article><article className="team-roster-card">{items(3).map(i => <div className="sales-skeleton-team" key={i}><Shape width={100} height={12} /><Rows count={i === 2 ? 3 : 1} columns={7} avatar /></div>)}</article></>; }
function Filters({ advisors }) { return <><Heading />{advisors ? <div className="sales-skeleton-advisors">{items(6).map(i => <div key={i}><Shape circle width={34} height={34} /><Shape width={55} height={10} /></div>)}</div> : <Fields count={6} />}</>; }
const labels = { seguimiento: 'órdenes y resumen', kpis: 'resumen de órdenes', teamSummary: 'resumen semanal del equipo', registration: 'formulario de venta', detail: 'datos y actividad de la orden', team: 'ventas e integrantes del equipo', advisors: 'asesores', filters: 'filtros' };
export function VentasSkeleton({ variant = 'seguimiento', includeKpis = true }) {
  return <div role="status" aria-busy="true" aria-label={'Cargando ' + labels[variant]} data-loading-skeleton={variant} className={`sales-skeleton sales-skeleton-${variant}`}>
    <span className="sr-only">Cargando {labels[variant]}…</span><div className="sales-skeleton-content" aria-hidden="true">
      {variant === 'seguimiento' ? <>{includeKpis && <Kpis />}<Table /></> : variant === 'kpis' ? <Kpis /> : variant === 'teamSummary' ? <div className="team-week-summary"><Shape width={28} height={26} /><Shape width={160} height={12} /></div> : variant === 'registration' ? <Registration /> : variant === 'detail' ? <Detail /> : variant === 'team' ? <Team /> : <Filters advisors={variant === 'advisors'} />}
    </div>
  </div>;
}
