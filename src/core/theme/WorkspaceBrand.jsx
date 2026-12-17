import { useAppearance } from './appearanceContext.js';

export function BrandMark({ brand, className }) {
  if (brand?.logo) {
    return <span className={className}><img className="crm-company-logo" alt="" src={'data:image/png;base64,' + brand.logo}/></span>;
  }
  const initials = brand?.nombre?.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  return <span className={className} aria-hidden="true">{initials || 'DH'}</span>;
}

export function WorkspaceBrandName() {
  return <strong>{useAppearance()?.empresa?.nombre || 'Dealer-hub'}</strong>;
}
