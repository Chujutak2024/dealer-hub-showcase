import { CrmInput } from '../../../../../core/ui/fields/CrmFields.jsx';
import { normalizarTelefonoMovil } from '../../../../../shared/utils/formatters.js';
import { useRef } from 'react';

export function SeguimientoInlineEditor({ label, value, initialValue, numeric, maxLength = 2000, saving, error, onChange, onSave, onCancel }) {
  const pending = useRef(false), canceled = useRef(false), input = useRef(null);
  function handlePaste(event) {
    if (!numeric) return;
    event.preventDefault();
    const target = event.currentTarget;
    const pasted = normalizarTelefonoMovil(event.clipboardData.getData('text'));
    if (!pasted) return;
    const cur = String(value ?? '');
    const start = target.selectionStart ?? 0;
    const end = target.selectionEnd ?? cur.length;
    const next = normalizarTelefonoMovil(cur.slice(0, start) + pasted + cur.slice(end)).slice(0, maxLength);
    onChange(next);
    requestAnimationFrame(() => {
      if (document.activeElement === target) {
        const cursor = Math.min(start + pasted.length, next.length);
        target.setSelectionRange(cursor, cursor);
      }
    });
  }
  async function commit(reason, nextFocus) {
    if (pending.current || canceled.current || saving || (reason === 'blur' && error)) return;
    if (value === initialValue) {
      canceled.current = true; onCancel(reason === 'enter');
      if (reason === 'tab' && nextFocus) requestAnimationFrame(() => nextFocus.focus({ preventScroll: true }));
      return;
    }
    pending.current = true;
    const saved = await onSave(value, reason);
    pending.current = false;
    if (!saved && reason !== 'enter') input.current?.focus({ preventScroll: true });
    if (saved && nextFocus) requestAnimationFrame(() => {
      if (nextFocus.isConnected && document.activeElement === document.body) nextFocus.focus({ preventScroll: true });
    });
  }
  return <div className="crm-inline-editor">
    <CrmInput ref={input} aria-label={label} aria-description="Enter para guardar, Escape para cancelar. También se guarda al salir de la celda."
      aria-invalid={Boolean(error)} aria-busy={saving} value={value} autoFocus inputMode={numeric ? 'numeric' : undefined} maxLength={maxLength} readOnly={saving}
      onPaste={handlePaste}
      onChange={e => onChange(numeric ? e.target.value.replace(/\D/g, '').slice(0, maxLength) : e.target.value)} onBlur={e => commit('blur', e.relatedTarget)}
      onKeyDown={e => {
        if (e.isComposing || e.nativeEvent.isComposing) return;
        if (e.key === 'Tab' && !error) {
          const stops = [...(e.currentTarget.closest('table')?.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href],[tabindex="0"]') || [])];
          const nextFocus = stops[stops.indexOf(e.currentTarget) + (e.shiftKey ? -1 : 1)];
          if (nextFocus) { e.preventDefault(); commit('tab', nextFocus); }
        }
        if (e.key === 'Enter') { e.preventDefault(); commit('enter'); }
        if (e.key === 'Escape' && !saving && !pending.current) { e.preventDefault(); canceled.current = true; onCancel(true); }
      }} />
    {error && <span role="alert">{error}</span>}
  </div>;
}
