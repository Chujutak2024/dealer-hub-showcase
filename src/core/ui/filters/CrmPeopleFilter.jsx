import { useState } from 'react';
import { Search, UserRound } from 'lucide-react';
import { CrmAvatar } from '../atoms/CrmAvatar.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmInput } from '../fields/CrmFields.jsx';
import { CrmFilterControl } from './CrmFilterControl.jsx';
import { CrmFilterError } from './CrmFilterError.jsx';
import { searchFilterOptions, toggleFilterValue } from './filterOptions.js';

function PeopleSelection({ options, values, onApply, close, title, searchLabel, emptyLabel, error, onRetry }) {
  const [draft,setDraft]=useState(()=>[...values]);
  const [query,setQuery]=useState(''),[selectedOnly,setSelectedOnly]=useState(false);
  const visible=searchFilterOptions(options,query).filter(option=>!selectedOnly||draft.includes(option.value));
  const groups=new Map();
  for (const option of visible) {
    const group=option.group || 'Sin equipo';
    if (!groups.has(group)) groups.set(group,[]);
    groups.get(group).push(option);
  }
  return <div className="crm-people-filter">
    <div className="crm-panel-heading"><h2>{title}</h2><span role="status">{draft.length} seleccionados</span></div>
    {error ? <CrmFilterError error={error} onRetry={onRetry}/> : <>
      <label className="crm-search-field"><Search size={16} aria-hidden="true"/><CrmInput aria-label={searchLabel} placeholder="Buscar asesor..." value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <div className="crm-people-tabs" role="group" aria-label="Mostrar asesores"><CrmButton aria-pressed={!selectedOnly} onClick={()=>setSelectedOnly(false)}>Todos</CrmButton><CrmButton aria-pressed={selectedOnly} onClick={()=>setSelectedOnly(true)}>Seleccionados ({draft.length})</CrmButton><CrmButton className="crm-people-clear" disabled={!draft.length} onClick={()=>setDraft([])}>Limpiar</CrmButton></div>
      <div className="crm-people-groups">{[...groups].sort(([a],[b])=>a.localeCompare(b,'es')).map(([group,people])=><section key={group} aria-label={group}><h3>{group}</h3><div className="crm-people-list">{people.map(option=>{
        const selected=draft.includes(option.value);
        return <button type="button" key={option.value} className={`crm-people-row ${selected?'is-selected':''}`} title={option.label} aria-label={option.label} aria-pressed={selected} disabled={option.disabled} onClick={()=>setDraft(toggleFilterValue(draft,option.value))}><CrmAvatar name={option.label} imageSrc={option.imageSrc} aria-hidden="true">{option.initials}</CrmAvatar><span className="crm-people-name">{option.label}</span></button>;
      })}</div></section>)}{!visible.length&&<p className="crm-caption" role="status">{query?'Sin coincidencias.':selectedOnly?'No hay asesores seleccionados.':emptyLabel}</p>}</div>
      <footer><span>{draft.length} de {options.length} asesores</span><CrmButton primary onClick={()=>{onApply(draft);close();}}>Aplicar filtro</CrmButton></footer>
    </>}
  </div>;
}

export function CrmPeopleFilter({ controller, options, values, onValuesChange, family, loading, skeleton, error, onRetry, title='Filtrar por asesor', searchLabel='Buscar asesor', emptyLabel='No hay asesores disponibles.' }) {
  const selected=values.map(value=>options.find(option=>option.value===value)).filter(Boolean);
  const trigger=values.length ? <span className="crm-people-trigger"><span className="crm-people-avatars" aria-hidden="true">{selected.slice(0,3).map(option=><CrmAvatar key={option.value} name={option.label} imageSrc={option.imageSrc}>{option.initials}</CrmAvatar>)}</span>{values.length>3&&<span>+{values.length-3}</span>}{!selected.length&&<span>{values.length} seleccionados</span>}</span> : undefined;
  return <CrmFilterControl controller={controller} id="people" label={values.length?`Asesores: ${values.length} seleccionados`:'Asesores'} triggerContent={trigger} title={title} tooltip={title} icon={!values.length&&<UserRound size={16} aria-hidden="true"/>} active={values.length>0} width={320} family={family} panelClassName="crm-people-panel" loading={loading} skeleton={skeleton}>
    {({close})=><PeopleSelection options={options} values={values} onApply={onValuesChange} close={close} title={title} searchLabel={searchLabel} emptyLabel={emptyLabel} error={error} onRetry={onRetry}/>}
  </CrmFilterControl>;
}
