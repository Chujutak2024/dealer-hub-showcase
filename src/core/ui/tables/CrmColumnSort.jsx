import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { CrmTooltip } from '../CrmTooltip.jsx';

// The keyboard target stays in the header's tab order. Its visual control is
// portalled over the top border, outside both axes of the table's scroll clip.
export function CrmColumnSort({label,direction,onSort}) {
  const target=useRef(null),floating=useRef(null);
  const [hover,setHover]=useState(false),[floatingHover,setFloatingHover]=useState(false),[focus,setFocus]=useState(false);
  const [coarse,setCoarse]=useState(()=>window.matchMedia('(pointer:coarse)').matches);
  const visible=hover||floatingHover||focus||coarse;
  const Icon=direction==='ASC'?ArrowUp:direction==='DESC'?ArrowDown:ArrowUpDown;
  const description=direction==='ASC'?'Ordenar de mayor a menor':'Ordenar de menor a mayor';
  const accessible=`Ordenar ${label} ${direction==='ASC'?'descendente':'ascendente'}`;
  const sort=()=>onSort(direction==='ASC'?'DESC':'ASC');

  useEffect(()=>{
    const query=window.matchMedia('(pointer:coarse)'),change=()=>setCoarse(query.matches);
    query.addEventListener('change',change);
    return ()=>query.removeEventListener('change',change);
  },[]);

  useEffect(()=>{
    const header=target.current?.closest('th');
    if(!header)return;
    const enter=()=>setHover(true),leave=event=>{
      if(floating.current?.contains(event.relatedTarget))setFloatingHover(true);
      setHover(false);
    };
    header.addEventListener('pointerenter',enter);header.addEventListener('pointerleave',leave);
    return ()=>{header.removeEventListener('pointerenter',enter);header.removeEventListener('pointerleave',leave);};
  },[]);

  useLayoutEffect(()=>{
    if(!visible)return;
    const header=target.current?.closest('th'),button=floating.current;
    if(!header||!button)return;
    const scroller=header.closest('.seguimiento-table-scroll,.crm-data-table-scroll');
    let frame;
    const fit=()=>{
      const rect=header.getBoundingClientRect(),clip=scroller?.getBoundingClientRect();
      const x=rect.left+rect.width/2,y=rect.top;
      const inView=header.isConnected&&rect.width>0&&y>=0&&y<innerHeight&&x>=0&&x<innerWidth&&
        (!clip||(x>=clip.left+10&&x<=clip.right-10&&rect.bottom>clip.top&&y<=clip.bottom));
      button.style.left=`${x}px`;button.style.top=`${y}px`;button.style.visibility=inView?'visible':'hidden';
    };
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fit);};
    fit();
    const observer=new ResizeObserver(schedule);observer.observe(header);
    window.addEventListener('scroll',schedule,true);window.addEventListener('resize',schedule);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('scroll',schedule,true);window.removeEventListener('resize',schedule);};
  },[visible]);

  return <>
    <button ref={target} type="button" className="crm-column-sort" aria-label={accessible}
      onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)} onClick={sort}><Icon size={12} aria-hidden="true"/></button>
    {visible&&createPortal(<CrmTooltip text={description}><button ref={floating} type="button" tabIndex={-1}
      className="crm-floating-column-sort" data-keyboard-focus={focus||undefined} aria-hidden="true" aria-label={accessible}
      onPointerEnter={()=>setFloatingHover(true)} onPointerLeave={()=>setFloatingHover(false)}
      onMouseDown={event=>event.preventDefault()} onClick={event=>{event.stopPropagation();sort();}}>
      <Icon size={12} aria-hidden="true"/>
    </button></CrmTooltip>,document.body)}
  </>;
}
