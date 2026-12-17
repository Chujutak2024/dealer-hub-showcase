import { AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmPopover } from '../overlays/CrmPopover.jsx';
import { CrmTooltip } from '../CrmTooltip.jsx';
import { CrmLoadingTransition } from '../CrmLoadingTransition.jsx';
import { useCrmFilters } from './useCrmFilters.js';
import { CrmDropdownGroup } from '../CrmDropdownGroup.jsx';

export function CrmFilterControl({ controller, id, label, triggerContent, title = label, tooltip = label, icon, active, chevron = true, width = 340, family, className = '', panelClassName = '', loading = false, skeleton, children, onOpen, focusOnOpen = true }) {
  const local = useCrmFilters();
  const state = controller || local;
  const expanded = state.panel?.id === id;
  return <><CrmTooltip text={tooltip}><CrmButton className={`crm-toolbar-control crm-filter-trigger ${active ? 'is-active' : ''} ${className}`} aria-label={triggerContent ? label : undefined} aria-expanded={expanded} aria-haspopup="dialog" onClick={event => { if (!expanded) onOpen?.(); state.toggle(id, event.currentTarget); }}>
    {icon}<span>{triggerContent ?? label}</span>{chevron && <ChevronDown size={14} aria-hidden="true" />}
  </CrmButton></CrmTooltip><AnimatePresence>{expanded && <CrmPopover key={id} anchor={state.panel.anchor} onClose={state.close} width={width} family={family} className={`crm-filter-surface ${panelClassName}`} label={title} focusOnOpen={focusOnOpen}>
    <CrmLoadingTransition className="crm-filter-loading-transition" loading={loading} skeleton={skeleton}><CrmDropdownGroup>{typeof children === 'function' ? children({ close:state.close }) : children}</CrmDropdownGroup></CrmLoadingTransition>
  </CrmPopover>}</AnimatePresence></>;
}
