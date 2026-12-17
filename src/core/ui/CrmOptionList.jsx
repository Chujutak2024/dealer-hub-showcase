import { useEffect, useRef } from 'react';
import { CrmMotionButton } from './CrmMotion.jsx';

export function CrmOptionList({ id, label, options, value, onSelect, disabled = false, onClose }) {
  const ref = useRef(null);
  const typed = useRef({ text: '', time: 0 });
  useEffect(() => {
    const selected = ref.current?.querySelector('[aria-selected="true"]') || ref.current?.querySelector('button:not(:disabled)');
    selected?.focus({ preventScroll: true });
    if (selected && ref.current) ref.current.scrollTop = Math.max(0, selected.offsetTop - ref.current.clientHeight / 2);
  }, []);
  function keyboard(event) {
    const buttons = [...ref.current.querySelectorAll('button:not(:disabled)')];
    const index = buttons.indexOf(document.activeElement);
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % buttons.length;
    if (event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = buttons.length - 1;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); return; }
    if (event.key === 'Tab') { onClose(); return; }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && event.key !== ' ') {
      const now = Date.now();
      typed.current = { text: (now - typed.current.time < 700 ? typed.current.text : '') + event.key.toLocaleLowerCase('es'), time: now };
      next = buttons.findIndex(button => button.textContent.toLocaleLowerCase('es').startsWith(typed.current.text));
      if (next < 0) next = undefined;
    }
    if (next !== undefined && buttons.length) { event.preventDefault(); buttons[next]?.focus(); }
  }
  return <div ref={ref} id={id} role="listbox" aria-label={label} className="crm-standard-options" onKeyDown={keyboard}>
    {options.map(option => <CrmMotionButton type="button" role="option" key={option.value}
      aria-selected={String(value) === String(option.value)} disabled={disabled || option.disabled}
      className="crm-standard-option"
      onClick={() => onSelect(option.value)}>
      <span>{option.label}</span>
    </CrmMotionButton>)}
  </div>;
}
