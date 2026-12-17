import { Link } from 'react-router-dom';
import { PanelLeftOpen, Settings } from 'lucide-react';
import { FigmaIcon } from '../FigmaIcon.jsx';
import { CrmTooltip } from '../CrmTooltip.jsx';
import { CrmProfileMenu } from './CrmProfileMenu.jsx';
import { BrandMark } from '../../theme/WorkspaceBrand.jsx';
import { DEFAULT_BRAND_NAME } from '../../theme/appearanceColors.js';
import { useAppearance } from '../../theme/appearanceContext.js';
// El engranaje abre Configuración; el avatar del pie abre la tarjeta de perfil y Cerrar sesión.
export function CrmModuleRail({ areas, activeArea, profileName, profileImageSrc, profileEmail, profileRole, onLogout, home, collapsed, compact, toggleRef, onToggle, onNavigate, contextAvailable = true, settingsTo }) {
  const name = useAppearance()?.empresa;
  return <aside className="crm-module-rail" aria-label="Módulos del CRM" inert={compact && !collapsed}>
    <Link to={home} className="crm-rail-brand" aria-label={(name?.nombre || DEFAULT_BRAND_NAME) + ', ir a Ventas'} onClick={onNavigate}><BrandMark brand={name} className="crm-brand-mark"/></Link>
    {collapsed && contextAvailable && <button type="button" className="crm-rail-toggle" ref={toggleRef} aria-label="Expandir menú de Ventas" aria-expanded={false} aria-controls="crm-sales-context" onClick={onToggle}><PanelLeftOpen size={18} aria-hidden="true" /></button>}
    <nav className="crm-module-nav" aria-label="Áreas">{areas.map(area => area.to ?
      <Link key={area.label} to={area.to} onClick={onNavigate} aria-current={activeArea === area.id ? 'page' : undefined} className={'crm-rail-item' + (activeArea === area.id ? ' is-active' : '')}><FigmaIcon name={area.icon} monochrome /><span>{area.label}</span></Link> :
      <CrmTooltip key={area.label} text={area.label + ' · Próximamente'}><button type="button" className="crm-rail-item" disabled aria-label={area.label + ' · Próximamente'}><FigmaIcon name={area.icon} monochrome /><span>{area.label}</span></button></CrmTooltip>
    )}</nav>
    <div className="crm-rail-footer">
      {settingsTo && <CrmTooltip text="Configuración">
        <Link to={settingsTo} onClick={onNavigate} aria-current={activeArea === 'profile' ? 'page' : undefined}
          aria-label="Configuración" className={'crm-rail-settings' + (activeArea === 'profile' ? ' is-active' : '')}>
          <Settings size={19} aria-hidden="true" />
        </Link>
      </CrmTooltip>}
      <CrmProfileMenu name={profileName} imageSrc={profileImageSrc} email={profileEmail} role={profileRole} onLogout={onLogout} />
    </div>
  </aside>;
}
