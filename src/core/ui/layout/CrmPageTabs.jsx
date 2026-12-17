import '../../theme/page-tabs.css';
import { NavLink } from 'react-router-dom';

/** Route tabs and controlled views share the same presentation. */
export function CrmPageTabs({items,label='Vistas',value,onValueChange,panelId}) {
  const controlled=typeof onValueChange==='function';
  function navigatePanel(event, id) {
    if (!panelId) return;
    const enabled = items.filter(item => !item.disabled);
    const index = enabled.findIndex(item => item.id === id);
    const last = enabled.length - 1;
    const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
    if (next === undefined || !enabled[next]) return;
    event.preventDefault();
    onValueChange(enabled[next].id);
    document.getElementById(`${panelId}-${enabled[next].id}`)?.focus();
  }
  return <nav className="crm-page-tabs" aria-label={label} role={controlled?'tablist':undefined}>{items.map(item=>controlled?
    <button key={item.id} type="button" role="tab" disabled={item.disabled} aria-selected={value===item.id}
      id={panelId ? `${panelId}-${item.id}` : undefined} aria-controls={panelId}
      tabIndex={panelId ? (value === item.id ? 0 : -1) : undefined} onKeyDown={panelId ? event => navigatePanel(event, item.id) : undefined}
      className={'crm-page-tab '+(value===item.id?'is-active':'')} onClick={()=>onValueChange(item.id)}>{item.label}</button>:
    <NavLink key={item.id} end to={item.to} className={({isActive})=>'crm-page-tab '+(isActive?'is-active':'')}>{item.label}</NavLink>
  )}</nav>;
}
