import { useState } from 'react';
import { getConfiguredApiMode } from '../../../../../core/api/httpClient.js';
import { CrmColumnCatalog } from '../../../../../core/ui/tables/CrmColumnCatalog.jsx';
import { CrmColumnMenu } from '../../../../../core/ui/tables/CrmColumnMenu.jsx';
import { CrmMotionButton } from '../../../../../core/ui/CrmMotion.jsx';
import { AlignLeft, ArrowDownUp, ArrowLeft, ArrowRight, CalendarDays, Clock3, EyeOff, Hash, ListFilter, Mail, MapPin, Plus, Radio, Table2, UserRound } from 'lucide-react';
import { CrmButton } from '../../../../../core/ui/atoms/CrmButton.jsx';
import { CrmPopover } from '../../../../../core/ui/overlays/CrmPopover.jsx';
import { TODAS_LAS_COLUMNAS } from '../constants/columnasConstants.js';
import { REQUIRED_COLUMNS } from '../domain/tableLayout.js';
import { canFilterColumn, columnFilterValues, canSortColumn, canGroupColumn } from '../../domain/seguimientoFilterPolicy.js';

const FIELD_ICONS={cliente:UserRound,dni:Hash,contacto:Hash,correo:Mail,operador:Radio,modalidad:Table2,creacion:CalendarDays,entrega:CalendarDays,franja:Clock3,observaciones:AlignLeft,comentario:AlignLeft,asesor:UserRound,estado:ListFilter,plan:Table2};
const CATALOG_GROUPS=[
  {label:'Venta',ids:['operador','modalidad','franja','observaciones','creacion','asesor','orden','estado','comentario','portar','plan','entrega']},
  {label:'Cliente',ids:['cliente','correo','dni','contacto']},
  {label:'Ubicación',ids:['departamento','provincia','distrito','direccion','referencia']},
  {label:'Migración',ids:['lineaMigrada','planAnterior','planDestino','fechaCambio']},
];
export function SeguimientoColumnMenu({requiredColumns=REQUIRED_COLUMNS,anchor,column,visibleColumns,canShowColumn=id=>!TODAS_LAS_COLUMNAS.find(item=>item.id===id)?.soloMigracion,filterCatalogs,selectedValues=[],onClose,onFilter,onSort,onGroup,onHide,onAdd,onMove,advisorDisplay='avatar',onAdvisorDisplayChange=()=>{}}) {
  const [values,setValues]=useState(selectedValues);
  const catalogGroups=CATALOG_GROUPS.map(group=>({label:group.label,columns:TODAS_LAS_COLUMNAS.filter(c=>group.ids.includes(c.id)&&canShowColumn(c.id)).map(c=>({
    ...c,icon:FIELD_ICONS[c.id]||(group.label==='Ubicación'?MapPin:Hash),disabled:c.restSupported===false&&getConfiguredApiMode()==='rest',
    title:c.restSupported===false&&getConfiguredApiMode()==='rest'?'Pendiente: todavía no se registra una franja horaria en el backend.':undefined,
  }))})).filter(group=>group.columns.length);
  const catalog=(child,closeChild)=><CrmColumnCatalog groups={catalogGroups} visibleColumns={visibleColumns} searchLabel="Buscar campo de la orden" onClose={closeChild} onAdd={id=>{onAdd(id,column?.id,child?.side||'right');onClose();}}/>;
  if(!column)return <CrmPopover anchor={anchor} onClose={onClose} width={320} focusOnOpen label="Añadir columna" className="crm-column-panel crm-column-add-panel">{catalog(null,onClose)}</CrmPopover>;
  const distinct=columnFilterValues(column.id,filterCatalogs,values);
  const index=visibleColumns.indexOf(column.id);
  const move=direction=>{onMove(column.id,visibleColumns[index+direction],direction<0?'left':'right');onClose();};
  const actions=[
    ...(column.id==='asesor'?[{Icon:UserRound,label:advisorDisplay==='name'?'Mostrar avatares':'Mostrar nombres',action:()=>{onAdvisorDisplayChange(advisorDisplay==='name'?'avatar':'name');onClose();}}]:[]),
    ...(canFilterColumn(column.id)?[{Icon:ListFilter,label:'Filtrar por esta columna',type:'filter',panelLabel:'Filtrar por '+column.label,disabled:column.restSupported===false&&getConfiguredApiMode()==='rest'}]:[]),
    ...(canSortColumn(column.id)?[{Icon:ArrowDownUp,label:'Ordenar',type:'sort',panelLabel:'Ordenar por '+column.label}]:[]),
    ...(canGroupColumn(column.id)?[{Icon:Table2,label:'Agrupar por '+column.label,action:()=>{onGroup(column.id);onClose();}}]:[]),
    {Icon:Plus,label:'Añadir a la izquierda',accessible:'Añadir columna a la izquierda',type:'add',side:'left',width:304,separatorBefore:true},
    {Icon:Plus,label:'Añadir a la derecha',accessible:'Añadir columna a la derecha',type:'add',side:'right',width:304},
    {Icon:ArrowLeft,label:'Mover a la izquierda',disabled:index<=0,action:()=>move(-1)},
    {Icon:ArrowRight,label:'Mover a la derecha',disabled:index>=visibleColumns.length-1,action:()=>move(1)},
    {Icon:EyeOff,label:'Ocultar de esta vista',disabled:requiredColumns.includes(column.id),action:()=>{onHide(column.id);onClose();}},
  ];
  return <CrmColumnMenu anchor={anchor} label={column.label} actions={actions} onClose={onClose} renderSubmenu={(child,{closeSubmenu})=>
    child.type==='add'?catalog(child,closeSubmenu):child.type==='sort'?<div className="crm-column-values">{[['ASC','Ascendente'],['DESC','Descendente']].map(([value,label])=><button type="button" className="crm-column-value" key={value} onClick={()=>{onSort(column.id,value);onClose();}}>{label}</button>)}</div>:<>
      <p className="crm-caption">Mostrar órdenes cuyo {column.label.toLowerCase()} es:</p>
      <div className="crm-filter-bulk"><CrmButton disabled={!distinct.length||distinct.every(value=>values.includes(value))} onClick={()=>setValues(distinct)}>Seleccionar todos</CrmButton><CrmButton disabled={!values.length} onClick={()=>setValues([])}>Limpiar</CrmButton></div>
      <div className="crm-column-values">{distinct.map(value=><CrmMotionButton type="button" whileHover={{backgroundColor:'#E6F3FF'}} aria-pressed={values.includes(value)} className={'crm-column-value '+(values.includes(value)?'is-active':'')} key={value} onClick={()=>setValues(values.includes(value)?values.filter(v=>v!==value):[...values,value])}>{value||'Sin valor'}</CrmMotionButton>)}</div>
      <div className="crm-panel-heading"><small>{values.length} seleccionadas</small><CrmButton primary onClick={()=>{onFilter(column.id,distinct.every(value=>values.includes(value))?[]:values);onClose();}}>Aplicar</CrmButton></div>
    </>}/>
}
