import { ListFilter, MoreHorizontal } from 'lucide-react';
import { CrmTooltip } from '../CrmTooltip.jsx';
import { CrmColumnResizeHandle } from './CrmColumnResizeHandle.jsx';
import { CrmColumnSort } from './CrmColumnSort.jsx';
import '../../theme/table-columns.css';

// Sales and directories share the same affordances; modules own server capabilities.
export function CrmColumnHeading({label,direction,sorted=!!direction,onSort,onMenu,menuOpen=false,filtered=false}) {
  return <div className="crm-column-heading crm-shared-column-heading">
    <div className="crm-column-label-group"><span className="crm-column-title">{label}</span>
    {onSort&&<CrmColumnSort label={label} direction={direction} sorted={sorted} onSort={onSort}/>}
    </div><CrmTooltip text={`Opciones de ${label}`}><button type="button" className="crm-column-trigger" aria-label={`Opciones de columna ${label}`} aria-haspopup="dialog" aria-expanded={menuOpen} data-filtered={filtered||undefined} onClick={onMenu}>{filtered?<ListFilter size={14} aria-hidden="true"/>:<MoreHorizontal size={14} strokeWidth={1.8} aria-hidden="true"/>}</button></CrmTooltip>
  </div>;
}

export function CrmColumnHeader({column,width,bounds,direction,primarySort,filtered,onSort,onMenu,menuOpen,onResize,onResizeStart,reorder,onMove}) {
  return <th {...reorder?.headerProps(column)} scope="col" data-column-id={column.id} data-filtered={filtered||undefined} className="crm-shared-column-header" aria-sort={primarySort?(direction==='ASC'?'ascending':'descending'):undefined}
    onContextMenu={event=>{event.preventDefault();onMenu(event);}}
    onKeyDown={event=>{
      if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();onMenu(event);}
      else if(event.altKey&&['ArrowLeft','ArrowRight'].includes(event.key)&&!event.target.closest('.crm-column-resizer')){event.preventDefault();onMove(event.key==='ArrowLeft'?-1:1);}
    }}>
    <CrmColumnHeading label={column.label} direction={direction} onSort={onSort} onMenu={onMenu} menuOpen={menuOpen} filtered={filtered}/>
    <CrmColumnResizeHandle label={column.label} width={width} bounds={bounds} onChange={onResize} onStart={onResizeStart}/>
  </th>;
}
