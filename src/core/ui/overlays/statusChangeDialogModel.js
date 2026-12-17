export const STATUS_DIALOG_TONES = {
  pending: { backgroundColor: '#C5C8CA', color: '#1E293B' },
  neutral: { backgroundColor: '#C5C8CA', color: '#1E293B' },
  danger: { backgroundColor: '#E2445C', color: '#FFFFFF' },
  cancelled: { backgroundColor: '#E2445C', color: '#FFFFFF' },
  success: { backgroundColor: '#00C875', color: '#FFFFFF' },
  activated: { backgroundColor: '#00C875', color: '#FFFFFF' },
  warning: { backgroundColor: '#FDAB3D', color: '#1E293B' },
  info: { backgroundColor: '#E8F3FF', color: 'var(--crm-blue)' },
};

export const DEFAULT_PRECISION_OPTIONS = [
  { value: 'EXACTA', label: 'Exacta' },
  { value: 'ESTIMADA', label: 'Estimada' },
];

export function isOtherReasonOption(option) {
  if (!option) return false;
  if (typeof option.isOtro === 'boolean') return option.isOtro;
  const code = String(option.value ?? option.codigo ?? '').toUpperCase();
  const label = String(option.label ?? option.etiqueta ?? '').toLowerCase();
  return code.includes('OTRO') || label.includes('otro');
}

export function buildAutoComment(option, detailText = '') {
  const cleanDetail = String(detailText || '').trim();
  if (!option) return cleanDetail;
  const label = String(option.label ?? option.etiqueta ?? '').trim();
  if (isOtherReasonOption(option)) {
    return cleanDetail || label;
  }
  return cleanDetail ? `${label} - ${cleanDetail}` : label;
}
