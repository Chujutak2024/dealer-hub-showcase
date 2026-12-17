import { ArrowDownUp, Trash2 } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmFilterControl } from './CrmFilterControl.jsx';
import { CrmSelectFilter } from './CrmSelectFilter.jsx';

export function CrmSortFilter({ controller, label = 'Ordenar', title = 'Ordenar por', active, criteria = [], fields = [], directions = [{value:'DESC',label:'Descendente'},{value:'ASC',label:'Ascendente'}], onChange, defaultCriterion, newCriterion, onSave, family }) {
  const update = (index, patch) => onChange(criteria.map((criterion, position) => position === index ? { ...criterion, ...patch } : criterion));
  return <CrmFilterControl controller={controller} id="sort" label={label} title={title} active={active} icon={<ArrowDownUp size={16} aria-hidden="true" />} chevron={false} width={480} family={family} panelClassName="crm-sort-panel">
    {({ close }) => <><div className="crm-panel-heading"><h2>{title}</h2>{onSave && <CrmButton onClick={() => { onSave(); close(); }}>Guardar vista</CrmButton>}</div>
      <div className="crm-sort-list">{criteria.map((criterion, index) => <div className="crm-sort-row" key={index}>
        <CrmSelectFilter showLabel={false} label={`Columna del criterio ${index + 1}`} value={criterion.field} options={fields} family={family} onValueChange={field => update(index, { field })} />
        <CrmSelectFilter showLabel={false} label={`Dirección del criterio ${index + 1}`} value={criterion.direction} options={directions} family={family} onValueChange={direction => update(index, { direction })} />
        <CrmButton className="crm-icon-button" aria-label={`Eliminar criterio ${index + 1}`} onClick={() => onChange(criteria.length > 1 ? criteria.filter((_, position) => position !== index) : [{ ...defaultCriterion }])}><Trash2 size={16} aria-hidden="true" /></CrmButton>
      </div>)}</div>
      <CrmButton className="crm-add-criterion" onClick={() => onChange([...criteria, { ...newCriterion }])}>+ Añadir otro criterio</CrmButton>
    </>}
  </CrmFilterControl>;
}
