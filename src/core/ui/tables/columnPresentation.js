// Column sizes describe content, not typography. Views can override default/max or grow text.
export const COLUMN_PRESETS = Object.freeze({
  avatar: { min:56, default:64, max:76 },
  personNickname: { min:140, default:180, max:300 },
  personName: { min:180, default:220, max:420 },
  client: { min:220, default:260, max:600 },
  order: { min:150, default:160, max:240 },
  phone: { min:130, default:140, max:220 },
  phones: { min:200, default:220, max:320 },
  plan: { min:90, default:100, max:220 },
  date: { min:130, default:140, max:240 },
  compactDate: { min:110, default:120, max:200 },
  dateTime: { min:140, default:164, max:260 },
  dateRange: { min:160, default:180, max:280 },
  stageAgenda: { min:170, default:180, max:320 },
  identifier: { min:88, default:100, max:240 },
  status: { min:112, default:132, max:240 },
  text: { min:110, default:160, max:420 },
  longText: { min:140, default:280, max:600 },
  email: { min:180, default:220, max:420 },
});

// Before the font is measured, reserve a conservative label width plus controls/padding.
// A runtime measurement can replace this estimate without changing the data profile.
export function columnHeaderMinimum(label, { textWidth, chromeWidth } = {}) {
  const text = Number.isFinite(textWidth) ? textWidth : [...String(label || '')].length * 7;
  const chrome = Number.isFinite(chromeWidth) ? chromeWidth : (text <= 100 ? 22 : 62);
  return Math.ceil(Math.max(0, text) + Math.max(0, chrome));
}
export function resolveColumnBounds(column, { type = column.type, headerWidth, maxWidth } = {}) {
  const preset = COLUMN_PRESETS[type] || COLUMN_PRESETS.text;
  const baseMin = column.min ?? preset.min;
  const minimum = Math.max(baseMin, Number.isFinite(headerWidth) ? headerWidth : columnHeaderMinimum(column.label));
  const preferred = Number.isFinite(column.width) ? column.width : preset.default;
  const maximum = Math.max(minimum, maxWidth ?? (column.max ?? preset.max));
  return { min:minimum, default:Math.max(minimum, Math.min(maximum, preferred)), max:maximum };
}
export function columnTrack(type, grow) {
  const preset = COLUMN_PRESETS[type];
  return grow ? `minmax(${preset.min}px,${grow}fr)` : `${preset.default}px`;
}
