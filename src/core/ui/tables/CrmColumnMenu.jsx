import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { ChevronRight, X } from 'lucide-react';
import { CrmPopover } from '../overlays/CrmPopover.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmMotionButton } from '../CrmMotion.jsx';

function ColumnSubmenu({render,child,closeSubmenu,closeMenu}) {
  return render(child,{closeSubmenu,closeMenu});
}

export function CrmColumnFilterSubmenu({
  columnLabel,
  entityPlural = 'registros',
  options = [],
  selectedValues = [],
  onApply,
}) {
  const [values, setValues] = useState(selectedValues);
  const distinctValues = options.map(opt => (typeof opt === 'object' && opt !== null ? opt.value : opt));
  const labelFor = val => {
    const found = options.find(opt => typeof opt === 'object' && opt !== null && opt.value === val);
    return found ? found.label : val || 'Sin valor';
  };
  return (
    <>
      <p className="crm-caption">
        Mostrar {entityPlural} cuyo {String(columnLabel ?? '').toLowerCase()} es:
      </p>
      <div className="crm-filter-bulk">
        <CrmButton
          disabled={!distinctValues.length || distinctValues.every(value => values.includes(value))}
          onClick={() => setValues(distinctValues)}
        >
          Seleccionar todos
        </CrmButton>
        <CrmButton disabled={!values.length} onClick={() => setValues([])}>
          Limpiar
        </CrmButton>
      </div>
      <div className="crm-column-values">
        {distinctValues.map(value => (
          <CrmMotionButton
            type="button"
            whileHover={{ backgroundColor: '#E6F3FF' }}
            aria-pressed={values.includes(value)}
            className={'crm-column-value ' + (values.includes(value) ? 'is-active' : '')}
            key={String(value)}
            onClick={() =>
              setValues(values.includes(value) ? values.filter(v => v !== value) : [...values, value])
            }
          >
            {labelFor(value)}
          </CrmMotionButton>
        ))}
      </div>
      <div className="crm-panel-heading">
        <small>{values.length} seleccionadas</small>
        <CrmButton
          primary
          onClick={() =>
            onApply(
              distinctValues.length > 0 && distinctValues.every(value => values.includes(value)) ? [] : values,
            )
          }
        >
          Aplicar
        </CrmButton>
      </div>
    </>
  );
}

// Same menu and submenu interaction for every table; domain adapters supply actions/data.
export function CrmColumnMenu({ anchor, label, actions, onClose, renderSubmenu }) {
  const [child,setChild]=useState(null), timer=useRef(null), family=useId();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const cancelHover=()=>clearTimeout(timer.current);
  const mouseHover=event=>event.pointerType==='mouse'&&window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 641px)').matches;
  const closeChild=()=>{cancelHover();setChild(null);};
  const openChild=(anchor,item,focusOnOpen=false)=>{cancelHover();setChild({...item,anchor,focusOnOpen});};
  const deferClose=event=>{if(mouseHover(event)){cancelHover();timer.current=setTimeout(()=>setChild(null),150);}};
  function moveFocus(event) {
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
    const buttons=[...event.currentTarget.querySelectorAll('button:not(:disabled)')],index=buttons.indexOf(document.activeElement);
    if(index<0)return;
    event.preventDefault();
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
    buttons[next]?.focus();
  }
  return <>
    <CrmPopover anchor={anchor} onClose={onClose} width={220} focusOnOpen label={`Opciones de ${label}`} className="crm-column-panel" family={family} onPointerEnter={cancelHover} onPointerLeave={deferClose}>
      <div className="crm-column-actions" onKeyDown={moveFocus}>{actions.map(item=>{const {Icon,label,accessible,type,side,action,disabled}=item;return <div key={item.id||label}>
        {item.separatorBefore&&<hr/>}
        <button type="button" className={'crm-column-option '+(type&&child?.type===type&&child?.side===side?'is-active':'')} aria-label={accessible} aria-haspopup={type?'dialog':undefined} aria-expanded={type?child?.type===type&&child?.side===side:undefined} disabled={disabled}
          onPointerEnter={event=>{cancelHover();if(mouseHover(event)&&!disabled){const target=event.currentTarget;timer.current=setTimeout(()=>type?openChild(target,item):closeChild(),child?140:80);}}}
          onPointerLeave={cancelHover} onClick={event=>type?openChild(event.currentTarget,item,true):action()}
          onKeyDown={event=>{if(type&&event.key==='ArrowRight'){event.preventDefault();openChild(event.currentTarget,item,true);}}}>
          <Icon size={14} strokeWidth={1.6} aria-hidden="true"/><span>{label}</span>{type&&<ChevronRight size={13} strokeWidth={1.6} aria-hidden="true"/>}
        </button>
      </div>;})}</div>
    </CrmPopover>
    <AnimatePresence propagate>{child&&<CrmPopover key={child.type+(child.side||'')} anchor={child.anchor} onClose={closeChild} focusOnOpen={child.focusOnOpen} width={child.width||240} label={child.panelLabel||child.label} placement="side" gap={4} family={family} className={'crm-column-panel '+(child.type==='add'?'crm-column-add-panel':'')}
      onPointerEnter={cancelHover} onPointerLeave={deferClose} onKeyDown={event=>{
        if(event.key==='ArrowLeft'&&!event.target.matches('input,textarea')){event.preventDefault();child.anchor.focus();closeChild();}else moveFocus(event);
      }}>
      {child.type!=='add'&&<div className="crm-panel-heading"><h2>{child.panelLabel||child.label}</h2><button type="button" className="crm-column-close" aria-label="Cerrar submenú" onClick={()=>{child.anchor.focus();closeChild();}}><X size={14} aria-hidden="true"/></button></div>}
      <ColumnSubmenu render={renderSubmenu} child={child} closeSubmenu={closeChild} closeMenu={onClose}/>
    </CrmPopover>}</AnimatePresence>
  </>;
}
