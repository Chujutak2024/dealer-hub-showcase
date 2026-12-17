import { useState } from 'react';
import { CrmFormDialog } from './CrmFormDialog.jsx';
import { CrmButton } from '../atoms/CrmButton.jsx';
import { CrmInput, CrmTextarea } from '../fields/CrmFields.jsx';
import { CrmDropdown } from '../fields/CrmDropdown.jsx';
import { CrmInlineCalendar } from '../fields/CrmInlineCalendar.jsx';
import {
  STATUS_DIALOG_TONES,
  DEFAULT_PRECISION_OPTIONS,
  isOtherReasonOption,
  buildAutoComment,
} from './statusChangeDialogModel.js';

/**
 * Modal global reutilizable para cambios de estado que requieren motivo, comentario opcional/obligatorio o fecha.
 * Libre de acoplamiento de dominio (sirve para Ventas, Cobranzas, Personal, Operaciones).
 */
export function CrmStatusChangeDialog({
  title,
  subtitle,
  icon,
  statusTone = 'pending',
  iconStyle: customIconStyle,
  notice = 'El estado cambiará cuando guardes el motivo.',
  mode = 'reason', // 'reason' | 'date-only'
  options = [],
  loading = false,
  loadError = '',
  onRetry,
  initialValues,
  dateConfig,
  validateDate,
  reasonLabel = 'Motivo',
  reasonPlaceholder = 'Seleccionar motivo',
  submitLabel = 'Guardar cambio',
  cancelLabel = 'Cancelar',
  width = 460,
  onClose,
  onSubmit,
}) {
  const isDateOnly = mode === 'date-only';
  const [code, setCode] = useState(initialValues?.code || '');
  const [detail, setDetail] = useState(initialValues?.detail || '');
  const [date, setDate] = useState(initialValues?.date || '');
  const [precision, setPrecision] = useState(initialValues?.precision || 'EXACTA');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Re-sync local fields when the incoming initial values change (adjust state during render, no effect).
  const initialKey = JSON.stringify([initialValues?.code, initialValues?.detail, initialValues?.date, initialValues?.precision]);
  const [syncedKey, setSyncedKey] = useState(initialKey);
  if (syncedKey !== initialKey) {
    setSyncedKey(initialKey);
    if (initialValues) {
      if (initialValues.code !== undefined) setCode(initialValues.code);
      if (initialValues.detail !== undefined) setDetail(initialValues.detail);
      if (initialValues.date !== undefined) setDate(initialValues.date);
      if (initialValues.precision !== undefined) setPrecision(initialValues.precision);
    }
  }

  const normalizedOptions = options.map(item => ({
    ...item,
    value: item.value ?? item.codigo ?? '',
    label: item.label ?? item.etiqueta ?? '',
  }));

  const selectedOption = normalizedOptions.find(item => String(item.value) === String(code));
  const isOtro = isOtherReasonOption(selectedOption);

  const effectiveIconStyle = customIconStyle || STATUS_DIALOG_TONES[statusTone] || STATUS_DIALOG_TONES.info;

  const showDateInput = isDateOnly || Boolean(selectedOption?.tipoFecha) || Boolean(dateConfig?.show);
  const isDateRequired = isDateOnly
    ? (dateConfig?.required ?? true)
    : Boolean(selectedOption?.fechaObligatoria ?? dateConfig?.required);

  const resolvedDateLabel = dateConfig?.label || (
    isDateOnly
      ? 'Fecha real de activación'
      : selectedOption?.tipoFecha === 'ENTREGA'
      ? 'Nueva fecha de entrega'
      : selectedOption?.tipoFecha === 'FIN_PERMANENCIA'
      ? 'Fin de permanencia (si se conoce)'
      : 'Vencimiento de deuda (si se conoce)'
  );

  const showPrecisionSelect = !isDateOnly && Boolean(date) && (
    selectedOption?.value === 'PERMANENCIA' || Boolean(selectedOption?.showPrecision) || Boolean(dateConfig?.showPrecision)
  );
  function selectDate(value) {
    setDate(value);
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || loading || loadError) return;

    if (isDateOnly) {
      if (validateDate) {
        const dateErr = validateDate(date);
        if (dateErr) {
          setError(dateErr);
          return;
        }
      } else if (isDateRequired && !date) {
        setError('Indica una fecha válida.');
        return;
      }
    } else {
      if (!selectedOption) {
        setError('Selecciona un motivo.');
        return;
      }
      if (isOtro && !detail.trim()) {
        setError('Describe el motivo en el detalle.');
        return;
      }
      if (isDateRequired && !date) {
        setError('Este motivo requiere una fecha.');
        return;
      }
      if (date && validateDate) {
        const dateErr = validateDate(date);
        if (dateErr) {
          setError(dateErr);
          return;
        }
      }
    }

    const autoComment = isDateOnly ? '' : buildAutoComment(selectedOption, detail);

    setBusy(true);
    setError('');
    try {
      const ok = await onSubmit({
        code,
        reason: selectedOption || null,
        detail: detail.trim() || (selectedOption ? selectedOption.label : ''),
        rawDetail: detail.trim(),
        comment: autoComment,
        date: date || null,
        precision: date ? precision : null,
      });
      if (ok) {
        onClose();
      } else {
        setError('No se pudo confirmar el cambio. Revisa el aviso y el estado del registro antes de reenviar. Tu borrador se conserva.');
      }
    } catch (failure) {
      setError(
        failure?.status === 409
          ? 'El registro cambió. Cierra este diálogo y actualiza la tabla; tu cambio no se aplicó.'
          : failure?.status >= 500
          ? 'No se pudo completar el cambio en el servidor.'
          : failure?.message || 'No se pudo guardar el cambio.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <CrmFormDialog
      title={title}
      subtitle={subtitle}
      icon={icon}
      iconStyle={effectiveIconStyle}
      notice={notice}
      onClose={onClose}
      busy={busy}
      width={width}
      onSubmit={handleSubmit}
      actions={<>
        <CrmButton disabled={busy} onClick={onClose}>{cancelLabel}</CrmButton>
        <CrmButton primary type="submit" disabled={busy || loading || Boolean(loadError)}>
          {busy ? 'Guardando…' : submitLabel}
        </CrmButton>
      </>}
    >
      {loading && <p className="crm-form-dialog-hint" role="status">Cargando motivos…</p>}
      {loadError && (
        <div role="alert">
          {loadError} {onRetry && <CrmButton onClick={onRetry}>Reintentar</CrmButton>}
        </div>
      )}
      {!isDateOnly && !loading && !loadError && <>
        <div className="crm-form-field">
          <span>{reasonLabel} <em>*</em></span>
          <CrmDropdown
            label={reasonLabel}
            placeholder={reasonPlaceholder}
            options={normalizedOptions.map(item => ({ value: item.value, label: item.label }))}
            value={code}
            disabled={busy}
            onValueChange={nextCode => {
              setCode(nextCode);
              setDate('');
              setPrecision('EXACTA');
              setError('');
            }}
          />
        </div>
        <label className="crm-form-field">
          <span>
            {isOtro
              ? <>Detalle <em>*</em></>
              : <>Comentario <small style={{ fontWeight: 400, color: 'var(--crm-muted, #676879)' }}>(opcional)</small></>}
          </span>
          <CrmTextarea
            value={detail}
            required={isOtro}
            maxLength={2000}
            placeholder={isOtro ? 'Describe el motivo...' : 'Comentario adicional (opcional)...'}
            disabled={busy}
            onChange={event => {
              setDetail(event.target.value);
              setError('');
            }}
          />
        </label>
        {selectedOption?.advertencia && <p className="crm-form-dialog-hint">{selectedOption.advertencia}</p>}
      </>}
      {showDateInput && (dateConfig?.inlineCalendar ? (
        <div className="crm-form-field">
          <span>{resolvedDateLabel}{isDateRequired && <> <em>*</em></>}</span>
          <CrmInlineCalendar label={resolvedDateLabel} value={date} initialDate={dateConfig.initialDate}
            disabled={busy} onChange={selectDate} />
        </div>
      ) : (
        <label className="crm-form-field">
          <span>
            {resolvedDateLabel}{isDateRequired ? <> <em>*</em></> : null}
          </span>
          <CrmInput type="date" value={date} min={dateConfig?.min} max={dateConfig?.max}
            required={isDateRequired} disabled={busy} onChange={event => selectDate(event.target.value)} />
        </label>
      ))}
      {showPrecisionSelect && (
        <div className="crm-form-field">
          <span>Precisión de la fecha</span>
          <CrmDropdown
            label="Precisión de la fecha"
            options={dateConfig?.precisionOptions || DEFAULT_PRECISION_OPTIONS}
            value={precision}
            disabled={busy}
            onValueChange={value => setPrecision(value)}
          />
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </CrmFormDialog>
  );
}
