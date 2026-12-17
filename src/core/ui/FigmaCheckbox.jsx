import { FigmaIcon } from './FigmaIcon.jsx';
import { useEffect, useRef } from 'react';

export function FigmaCheckbox({ indeterminate = false, icon = 'checked', ...props }) {
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current.indeterminate = indeterminate; }, [indeterminate]);
  return <span className="crm-checkbox">
    <input {...props} ref={inputRef} aria-checked={indeterminate ? 'mixed' : props.checked} type="checkbox" />
    <span className="crm-checkbox-check"><FigmaIcon name={icon} /></span>
  </span>;
}
