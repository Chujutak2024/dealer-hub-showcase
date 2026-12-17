import './delivery-loader.css';

function Wheel({ cx }) {
  return <g>
    <circle cx={cx} cy="91" r="16" fill="var(--crm-white)" stroke="var(--crm-ink)" strokeWidth="5"/>
    <g className="crm-delivery-wheel">
      <circle cx={cx} cy="91" r="8" stroke="var(--crm-subtle)" strokeWidth="2"/>
      <path d={`M${cx} 83V99M${cx-8} 91H${cx+8}`} stroke="var(--crm-subtle)" strokeWidth="2"/>
    </g>
    <circle cx={cx} cy="91" r="3" fill="var(--crm-ink)"/>
  </g>;
}

/** Compact, local illustration. Does not fetch, time or delay the real task. */
export function CrmDeliveryLoader({ label = 'Cargando…', description }) {
  return <div className="crm-delivery-loader" role="status" aria-live="polite" aria-atomic="true">
    <div className="crm-delivery-scene" aria-hidden="true">
      <svg className="crm-delivery-scenery" viewBox="0 0 220 118" fill="none" focusable="false">
        <g className="crm-delivery-tree"><path d="M244 104V58" stroke="var(--crm-green-ink)" strokeWidth="3" strokeLinecap="round"/><path d="M244 39C229 39 225 54 231 62C220 73 231 84 244 82C258 84 266 72 257 63C265 51 257 39 244 39Z" fill="var(--crm-status-success-bg)" fillOpacity=".24"/></g>
        <g className="crm-delivery-tree crm-delivery-tree-second"><path d="M244 104V69" stroke="var(--crm-green-ink)" strokeWidth="3" strokeLinecap="round"/><path d="M244 52C233 52 229 63 234 70C226 79 235 87 244 85C255 87 262 78 255 71C261 61 254 52 244 52Z" fill="var(--crm-status-success-bg)" fillOpacity=".18"/></g>
      </svg>
      <svg className="crm-delivery-bike" viewBox="0 0 220 118" fill="none" focusable="false">
        <Wheel cx={57}/><Wheel cx={163}/>
        <g className="crm-delivery-body" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 73C47 63 68 63 76 76" stroke="var(--crm-blue)" strokeWidth="6"/>
          <path d="M147 78C155 68 173 67 181 80" stroke="var(--crm-blue)" strokeWidth="6"/>
          <path d="M57 90L74 67H103L117 91H142L133 55L147 55L163 91" stroke="var(--crm-ink)" strokeWidth="5"/>
          <path d="M71 66H102L113 86H87L71 66Z" fill="var(--crm-blue)"/>
          <path d="M118 88L132 64L137 87H118Z" fill="var(--crm-blue)"/>
          <path d="M68 63H105" stroke="var(--crm-ink)" strokeWidth="7"/>
          <path d="M139 56L135 48H149" stroke="var(--crm-ink)" strokeWidth="4"/>
          <rect x="34" y="37" width="40" height="25" rx="5" fill="var(--crm-blue)"/>
          <path d="M49 45H60M54 41V49" stroke="var(--crm-white)" strokeWidth="2"/>
          <path d="M103 44L91 60L116 69L110 86" stroke="var(--crm-ink)" strokeWidth="9"/>
          <path d="M104 38L118 49L135 50" stroke="var(--crm-blue)" strokeWidth="10"/>
          <path d="M101 41L99 51" stroke="var(--crm-blue)" strokeWidth="12"/>
          <path d="M108 35C118 35 123 28 121 20H105L100 28L108 35Z" fill="var(--crm-selected)" stroke="var(--crm-ink)" strokeWidth="2"/>
          <path d="M99 26C96 16 102 10 111 10C121 10 125 17 123 24H109L106 29L99 26Z" fill="var(--crm-blue)"/>
          <path d="M110 19H123" stroke="var(--crm-white)" strokeWidth="2"/>
          <path d="M140 59H146" stroke="var(--crm-white)" strokeWidth="3"/>
        </g>
      </svg>
      <div className="crm-delivery-road"><span/><span/></div>
    </div>
    <p className="crm-delivery-label">{label}</p>
    {description&&<p className="crm-delivery-description">{description}</p>}
  </div>;
}
