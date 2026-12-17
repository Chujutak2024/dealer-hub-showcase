export const ORIGINAL_COLORS = {
  acento: '#0073ea',
  fondo: '#f3f6fc',
  menu: '#ffffff',
  loginFondo: '#021d44',
  loginAcento: '#0073ea',
};
export const DEFAULT_BRAND_NAME = 'Dealer Hub';

const white = '#ffffff';
const black = '#000000';
const colorPattern = /^#[0-9a-f]{6}$/i;
const channels = color => color.slice(1).match(/../g).map(value => parseInt(value, 16));

function mix(color, other, amount) {
  const target = channels(other);
  return '#' + channels(color).map((channel, index) =>
    Math.round(channel + (target[index] - channel) * amount).toString(16).padStart(2, '0'),
  ).join('');
}

function luminance(color) {
  const linear = channels(color).map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(a, b) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

const onColor = color => contrastRatio(color, black) >= contrastRatio(color, white) ? black : white;
const valid = color => typeof color === 'string' && colorPattern.test(color);

function readableAccent(accent, surfaces = []) {
  for (let step = 0; step <= 20; step++) {
    const candidate = mix(accent, black, step / 20);
    // Operational surfaces range from white to the darkest workspace tint.
    if (contrastRatio(candidate, '#f0f0f0') >= 4.5
      && surfaces.every(surface => contrastRatio(candidate, surface) >= 4.5)) return candidate;
  }
  return black;
}

export function hoverTint(color) {
  return valid(color) ? mix(color, white, 0.84) : '#e6f3ff';
}

export function appearanceTokens(empresa, personal) {
  const tokens = {};
  const fondo = valid(personal?.fondo) ? personal.fondo : empresa?.fondo;
  if (valid(fondo)) {
    // Curated light solid themes apply directly so they look distinct; darker custom colors are softened for legibility.
    const isLight = luminance(fondo) >= 0.65;
    tokens['--crm-workspace'] = isLight ? fondo : mix(fondo, white, 0.78);
    tokens['--crm-bg'] = isLight ? mix(fondo, white, 0.42) : mix(fondo, white, 0.88);
  }

  const acento = valid(empresa?.acento) ? empresa.acento : null;
  const menu = valid(empresa?.menu) ? empresa.menu : null;
  if (acento) {
    const hover = mix(acento, onColor(acento), 0.16);
    const selected = mix(acento, white, 0.86);
    const rowSelected = mix(acento, white, 0.88);
    const rowHover = mix(acento, white, 0.91);
    const navHover = mix(acento, white, 0.88);
    const railHover = mix(acento, white, 0.85);
    const teamHover = mix(acento, white, 0.87);
    const teamSelectedHover = mix(acento, white, 0.80);
    const teamCountBg = mix(acento, white, 0.85);
    const ink = readableAccent(acento, [selected, teamSelectedHover, tokens['--crm-workspace'] || white]);
    Object.assign(tokens, {
      '--crm-blue': ink,
      '--crm-blue-ink': ink,
      '--crm-blue-hover': readableAccent(hover),
      '--crm-primary-fill': acento,
      '--crm-primary-hover': hover,
      '--crm-primary-border': contrastRatio(acento, white) >= 3 ? acento : ink,
      '--crm-on-blue': onColor(acento),
      '--crm-on-blue-hover': onColor(hover),
      '--crm-selected': selected,
      '--crm-row-selected': rowSelected,
      '--crm-row-hover': rowHover,
      '--crm-nav-hover': navHover,
      '--crm-nav-hover-ink': ink,
      '--crm-rail-hover': railHover,
      '--crm-rail-hover-ink': ink,
      '--crm-nav-team-hover': teamHover,
      '--crm-nav-team-hover-ink': ink,
      '--crm-nav-team-selected-hover': teamSelectedHover,
      '--crm-nav-team-count-bg': teamCountBg,
      '--crm-nav-team-count-ink': ink,
      '--crm-nav-selected-ink': ink,
      '--crm-nav-selected-label': ink,
      '--crm-focus': ink,
      '--crm-field-focus-border': ink,
    });
  }

  if (menu) {
    const ink = onColor(menu);
    const rail = mix(menu, ink, 0.04);
    const navHover = acento ? mix(menu, acento, 0.14) : mix(menu, ink, 0.09);
    const railHover = acento ? mix(rail, acento, 0.16) : mix(rail, ink, 0.09);
    const hoverInk = acento && contrastRatio(readableAccent(acento), navHover) >= 4.5
      ? readableAccent(acento)
      : onColor(navHover);
    const border = mix(menu, ink, 0.18);
    const team = mix(menu, ink, 0.035);
    Object.assign(tokens, {
      '--crm-rail-bg': rail,
      '--crm-rail-ink': onColor(rail),
      '--crm-rail-hover': railHover,
      '--crm-rail-hover-ink': hoverInk,
      '--crm-rail-border': border,
      '--crm-nav-bg': menu,
      '--crm-nav-ink': ink,
      '--crm-nav-heading-ink': ink,
      '--crm-nav-muted': ink,
      '--crm-nav-hover': navHover,
      '--crm-nav-hover-ink': hoverInk,
      '--crm-nav-border': border,
      '--crm-nav-card-border': border,
      '--crm-nav-divider': border,
      '--crm-nav-team-bg': team,
      '--crm-nav-team-all-bg': team,
      '--crm-nav-team-ink': onColor(team),
      '--crm-nav-team-hover': navHover,
      '--crm-nav-team-hover-ink': hoverInk,
      '--crm-nav-team-selected-ink': black,
      '--crm-nav-team-selected-detail': black,
      '--crm-nav-team-detail': onColor(team),
      '--crm-nav-focus': ink,
    });
  }
  return tokens;
}

export function loginThemeTokens(brand) {
  // La vista previa recibe Empresa completa, pero el acceso público sólo recibe MarcaLogin.
  const accent = brand?.loginAcento;
  const tokens = appearanceTokens({ acento: accent });
  if (valid(brand?.loginFondo)) {
    tokens['--crm-login-panel'] = brand.loginFondo;
    tokens['--crm-login-panel-ink'] = onColor(brand.loginFondo);
  } else if (valid(accent)) {
    const derivedPanel = mix(accent, '#020d24', 0.78);
    tokens['--crm-login-panel'] = derivedPanel;
    tokens['--crm-login-panel-ink'] = onColor(derivedPanel);
  }
  return tokens;
}
