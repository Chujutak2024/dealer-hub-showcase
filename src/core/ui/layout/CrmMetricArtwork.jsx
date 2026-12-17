import { useId } from 'react';
import { Bike, CircleX, ClipboardCheck, ClipboardList, Clock3 } from 'lucide-react';

const symbols = { created: ClipboardList, pending: Clock3, delivery: Bike, active: ClipboardCheck, cancelled: CircleX };

export function CrmMetricArtwork({ kind }) {
  const face = `metric-face-${useId().replace(/:/g, '')}`;
  const Symbol = symbols[kind] || ClipboardList;
  const round = kind === 'pending' || kind === 'cancelled';
  return <svg viewBox="0 0 96 108" aria-hidden="true" focusable="false" className="crm-metric-artwork">
    <defs><linearGradient id={face} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="var(--crm-white)" stopOpacity=".98" />
      <stop offset="1" stopColor="var(--crm-white)" stopOpacity=".38" />
    </linearGradient></defs>
    <g transform="translate(6 8) rotate(12 44 48)">
      {round ? <>
        <ellipse cx="50" cy="53" rx="34" ry="38" fill="currentColor" opacity=".23" />
        <ellipse cx="43" cy="49" rx="33" ry="38" fill={`url(#${face})`} stroke="var(--crm-white)" strokeOpacity=".55" />
      </> : <>
        <rect x="24" y="22" width="57" height="74" rx="10" fill="currentColor" opacity=".23" />
        <rect x="17" y="16" width="57" height="74" rx="10" fill={`url(#${face})`} stroke="var(--crm-white)" strokeOpacity=".55" />
        <rect x="32" y="10" width="27" height="14" rx="4" fill="var(--crm-white)" fillOpacity=".9" />
        <path d="M28 76h32M28 82h22" stroke="var(--crm-white)" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round" />
      </>}
      <Symbol x={round ? 22 : 26} y={round ? 27 : 33} width="39" height="39" stroke="var(--crm-metric-bg)" strokeWidth="1.7" />
    </g>
  </svg>;
}
