import { CrmColumnResizeHandle } from '../../../../../core/ui/tables/CrmColumnResizeHandle.jsx';
import { columnBounds } from '../domain/tableLayout.js';

// Use the same measured limits for display, pointer drag, keyboard and reset.
export function ColumnResizeHandle({column,width,bounds=columnBounds(column.id),onChange,onStart,onEnd}) {
  return <CrmColumnResizeHandle label={column.label} width={width} bounds={bounds}
    onChange={value=>onChange(column.id,value)}
    onStart={anchor=>onStart(column.id,anchor)} onEnd={onEnd}/>;
}
