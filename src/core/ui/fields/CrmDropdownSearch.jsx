import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { CrmSearchField } from './CrmFields.jsx';
import { CrmOptionList } from '../CrmOptionList.jsx';
import { filterDropdownOptions } from '../dropdownSearch.js';
import '../dropdown-search.css';

export function CrmDropdownSearch({id,label,options,value,onSelect,onClose}) {
  const [query,setQuery]=useState(''),root=useRef(null);
  const filtered=filterDropdownOptions(options,query);
  useEffect(()=>{root.current?.querySelector('input')?.focus({preventScroll:true});},[]);
  return <div ref={root} className="crm-dropdown-search">
    <CrmSearchField label={`Buscar ${label.toLocaleLowerCase('es')}`} icon={<Search size={15} aria-hidden="true"/>} placeholder={`Buscar ${label.toLocaleLowerCase('es')}…`} value={query} autoComplete="off" spellCheck={false} aria-controls={id}
      onChange={event=>setQuery(event.target.value)} onKeyDown={event=>{
        if(event.nativeEvent.isComposing)return;
        if(event.key==='Escape'){event.preventDefault();event.stopPropagation();onClose();return;}
        if(event.key==='Enter'){
          event.preventDefault();
          const enabled=filtered.filter(option=>!option.disabled);
          if(enabled.length===1)onSelect(enabled[0].value);
        }
        if(event.key==='ArrowDown'||event.key==='ArrowUp'){
          event.preventDefault();
          const buttons=[...root.current.querySelectorAll('[role="option"]:not(:disabled)')];
          (event.key==='ArrowDown'?buttons[0]:buttons.at(-1))?.focus();
        }
      }}/>
    <CrmOptionList id={id} label={label} options={filtered} value={value} onSelect={onSelect} onClose={onClose} autoFocus={false}/>
    {!filtered.length&&<p className="crm-dropdown-search-empty" role="status">Sin coincidencias</p>}
  </div>;
}
