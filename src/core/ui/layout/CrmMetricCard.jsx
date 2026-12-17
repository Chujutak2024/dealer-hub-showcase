import { button as MotionButton, span as MotionSpan } from 'motion/react-m';
import { CrmMotion } from '../CrmMotion.jsx';
import { useCrmReducedMotion } from '../motion/useCrmReducedMotion.js';
import { CrmMetricArtwork } from './CrmMetricArtwork.jsx';

const cardStates = { rest: { y: 0 }, hover: { y: -3 }, press: { y: -1 } };
const artworkStates = { rest: { y: 0, rotate: 0 }, hover: { y: -2, rotate: -5 }, press: { y: 0, rotate: -2 } };
const response = { type: 'spring', stiffness: 420, damping: 32, mass: .6 };

export function CrmMetricCard({ label, value, tone = 'created', artwork = tone, pressed = false, loading = false, disabled = false, onClick, className = '', copyClassName = '', labelClassName = '', valueClassName = '' }) {
  const reduced = useCrmReducedMotion();
  return <CrmMotion><MotionButton type="button" className={`crm-metric-card ${className}`} data-tone={tone}
    aria-label={`${loading ? 'Cargando' : value} ${label}`} aria-pressed={pressed} aria-busy={loading || undefined}
    disabled={disabled} onClick={onClick} initial={false} animate="rest" variants={cardStates}
    whileHover={reduced ? undefined : 'hover'} whileTap={reduced ? undefined : 'press'} transition={reduced ? { duration: 0 } : response}>
    <span className={`crm-metric-card-copy ${copyClassName}`} aria-hidden="true">
      <span className={`crm-metric-card-label ${labelClassName}`}>{label}</span>
      <span className={`crm-metric-card-value ${valueClassName}`}>{loading ? '—' : value}</span>
    </span>
    <MotionSpan className="crm-metric-card-illustration" aria-hidden="true" variants={reduced ? undefined : artworkStates} transition={reduced ? { duration: 0 } : response}>
      <CrmMetricArtwork kind={artwork} />
    </MotionSpan>
  </MotionButton></CrmMotion>;
}
