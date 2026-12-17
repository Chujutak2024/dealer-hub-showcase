import { Group } from 'lucide-react';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { FigmaCheckbox } from '../FigmaCheckbox.jsx';
import { CrmFilterControl } from './CrmFilterControl.jsx';
import { CrmSelectFilter } from './CrmSelectFilter.jsx';

export function CrmGroupFilter({ controller, label = 'Agrupar por', title = 'Agrupar por', active, value, onChange, fields, orders, defaultValue, onSave, family }) {
  return <CrmFilterControl controller={controller} id="group" label={label} title={title} active={active} icon={<Group size={16} aria-hidden="true" />} width={480} family={family} panelClassName="crm-group-panel">
    {({ close }) => <><div className="crm-panel-heading"><h2>{title}</h2><CrmButton onClick={() => onChange({ ...defaultValue })}>Limpiar</CrmButton>{onSave && <CrmButton onClick={() => { onSave(); close(); }}>Guardar vista</CrmButton>}</div><div className="crm-group-fields"><CrmSelectFilter label="Columna" highlighted value={value.field} options={fields} family={family} onValueChange={field => onChange({ ...value, field })} /><CrmSelectFilter label="Orden de los grupos" value={value.order} options={orders} family={family} onValueChange={order => onChange({ ...value, order })} /></div><label className="crm-checkbox-label"><FigmaCheckbox checked={value.showEmpty} onChange={event => onChange({ ...value, showEmpty:event.target.checked })} />Mostrar grupos vacíos</label></>}
  </CrmFilterControl>;
}
