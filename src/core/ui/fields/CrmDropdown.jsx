import { useContext, useId, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CrmInput } from './CrmFields.jsx';
import { CrmDropdownSearch } from './CrmDropdownSearch.jsx';
import { DropdownGroupContext } from '../dropdownGroupContext.js';
import { CrmMotionButton } from '../CrmMotion.jsx';
import { FigmaIcon } from '../FigmaIcon.jsx';
import { CrmPopover } from '../overlays/CrmPopover.jsx';
import { CrmOptionList } from '../CrmOptionList.jsx';
import { TOKENS } from '../../theme/tokens.js';

export function CrmDropdown({
  options,
  value,
  onValueChange,
  onOpen,
  optionsLoading = false,
  searchable = false,
  label,
  name,
  disabled = false,
  icon = 'chevron',
  size = 'form',
  family,
  highlighted = false,
  triggerClassName = '',
  placeholder = 'Seleccionar',
  popoverWidth,
  width,
  ...aria
}) {
  const invalid = aria['aria-invalid'] === true || aria['aria-invalid'] === 'true';
  const id = useId();
  const ref = useRef(null);
  const [localOpen, setLocalOpen] = useState(false);
  const group = useContext(DropdownGroupContext);
  const open = group ? group.active === id : localOpen;
  const setOpen = next => {
    if (next && !open) onOpen?.();
    if (group) group.setActive(next ? id : null);
    else setLocalOpen(next);
  };
  const [anchor, setAnchor] = useState(null);
  const selected = options.find(option => String(option.value) === String(value));
  const close = (focus = true) => {
    setOpen(false);
    if (focus) ref.current?.focus();
  };
  const popoverW = popoverWidth || width || (anchor?.offsetWidth ? Math.max(224, anchor.offsetWidth) : 224);
  const Options = searchable ? CrmDropdownSearch : CrmOptionList;

  return (
    <span className={`crm-dropdown crm-dropdown-${size}`}>
      <CrmMotionButton
        ref={ref}
        name={name}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        disabled={disabled}
        className={`crm-dropdown-trigger ${triggerClassName}`}
        animate={{ borderColor: invalid ? '#E2445C' : open || highlighted ? TOKENS.colors.primary : '#C5C7D0' }}
        whileHover={{ borderColor: invalid ? '#E2445C' : TOKENS.colors.primary }}
        {...aria}
        onClick={event => {
          setAnchor(event.currentTarget);
          setOpen(!open);
        }}
        onKeyDown={event => {
          if (open && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            close();
          } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
            event.preventDefault();
            setAnchor(event.currentTarget);
            setOpen(true);
          }
        }}
      >
        <span
          className={selected ? '' : 'crm-dropdown-placeholder'}
          style={selected ? undefined : { color: 'var(--crm-muted, #737373)' }}
        >
          {selected?.label || placeholder}
        </span>
        <FigmaIcon name={icon} />
      </CrmMotionButton>
      {name && <CrmInput type="hidden" name={name} value={value ?? ''} />}
      <AnimatePresence>
        {open && (
          <CrmPopover
            key="options"
            anchor={anchor}
            width={popoverW}
            gap={6}
            family={family}
            onClose={() => close(false)}
            label={label}
            className="crm-standard-dropdown"
          >
            {optionsLoading ? <div id={id} className="crm-standard-options" role="status">Actualizando opciones…</div> : <Options
              id={id}
              label={label}
              options={options}
              value={value}
              onClose={close}
              onSelect={next => {
                onValueChange(next);
                close();
              }}
            />}
          </CrmPopover>
        )}
      </AnimatePresence>
    </span>
  );
}
