import { WorkspaceBrandName } from '../core/theme/WorkspaceBrand.jsx';
import { hasCapability } from '../core/auth/workspaceAccess.js';
import { preferenceKey } from '../core/auth/workspacePreferences.js';
import { useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronsLeft, RotateCcw, UsersRound, MapPin } from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { button as MotionButton } from 'motion/react-m';
import { salesScreenKey } from './salesRoutes.js';
import { FigmaCheckbox } from '../core/ui/FigmaCheckbox.jsx';
import { SeguimientoTeamContext } from '../core/context/SeguimientoTeamContext.js';
import { useVentasQuery } from '../modules/ventas/hooks/useVentasQueries.js';
import { FigmaIcon } from '../core/ui/FigmaIcon.jsx';
import { CrmMotion } from '../core/ui/CrmMotion.jsx';
import { CrmModuleRail } from '../core/ui/layout/CrmModuleRail.jsx';
import { CrmSidebarPanel } from '../core/ui/layout/CrmSidebarPanel.jsx';
import { CrmSidebarContentProvider, CrmSidebarOutlet } from '../core/ui/layout/CrmSidebarContent.jsx';
import { routeTo, workspaceLocation } from './routes.js';
import { activeModule, needsSalesSupervisors, moduleContext } from './moduleNavigation.js';
import { useAdminSession } from '../core/auth/adminSessionContext.js';
const profilePresentation = user => ({ name: user?.nombreVisible || user?.nombreCompleto || 'Demo', avatarUrl: null, email: user?.email || '', role: 'Administrador (demo)' });

const RAIL_WIDTH = 64, CONTEXT_WIDTH = 232, PREFERENCE_KEY = 'dealerhub_sales_sidebar_v1';
function subscribeCompact(callback) {
  const query = window.matchMedia('(max-width: 1100px)');
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}
const getCompactSnapshot = () => window.matchMedia('(max-width: 1100px)').matches;
const areas = [
  { id: 'home', label: 'Inicio', icon: 'operations', to: routeTo('home') },
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: routeTo('dashboard') },
  { id: 'sales', label: 'Portabilidad', icon: 'sales', to: routeTo('sales') },
];
function SalesContextPanel({ compact, onToggle, onClose, onNavigate }) {
  const location = useLocation();
  const {user}=useAdminSession();
  const coverageActive=location.pathname==='/cobertura';
  const workspaceActive = salesScreenKey(workspaceLocation(location).pathname) === 'seguimiento';
  const collectionsActive = location.pathname === '/cobranzas' || location.pathname.startsWith('/cobranzas/');
  const { teams, selectedTeams, setSelectedTeams, teamsLoading, teamsError, retryTeams } = useContext(SeguimientoTeamContext);
  return <CrmSidebarPanel compact={compact} onClose={onClose}>
    <header className="crm-context-heading"><div><WorkspaceBrandName/><span>Espacio de Ventas</span></div>
      <button type="button" className="crm-collapse" aria-expanded={true} aria-controls="crm-sales-context" aria-label={compact ? 'Cerrar menú de Ventas' : 'Contraer menú de Ventas'} onClick={onToggle}><ChevronsLeft size={17} aria-hidden="true" /></button></header>
    <div className="crm-sidebar-scroll">
      <section className="crm-sidebar-section" aria-label="Ventas">
        <nav id="crm-campaign-views" className="crm-campaign-nav" aria-label="Vistas de Ventas">
          <NavLink to={routeTo('sales')} end onClick={onNavigate} className={'crm-nav-item' + (workspaceActive ? ' crm-nav-active' : '')}><FigmaIcon name="tracking" monochrome /><span>Seguimiento</span></NavLink>
          {/* Cobertura and Cobranzas are not part of the public showcase. */}
        </nav>
      </section>
      {coverageActive && <CrmSidebarOutlet className="coverage-sidebar-filters" label="Estados de cobertura"/>}
      {hasCapability(user,'personal:administrar') && !collectionsActive && !coverageActive && <section className="crm-sidebar-teams" aria-label="Supervisores">
        <h2>Supervisores</h2>
        {!teamsLoading && !teamsError && teams.length > 0 && <label className="crm-all-teams"><FigmaCheckbox aria-label="Todos los supervisores" checked={selectedTeams.length === teams.length}
          onChange={() => setSelectedTeams(selectedTeams.length === teams.length ? [] : teams.map(t => t.id))} /><span>Todos los supervisores</span><span className="crm-team-selection-count" role="status" aria-atomic="true" aria-label={`${selectedTeams.length} de ${teams.length} supervisores seleccionados`}>{selectedTeams.length}/{teams.length}</span></label>}
        {teamsLoading && <div className="crm-team-status" role="status"><RotateCcw size={15} className="crm-team-loading-icon" aria-hidden="true" /><span>Cargando supervisores…</span></div>}
        {!teamsLoading && teamsError && <div className="crm-team-feedback">
          <div className="crm-team-feedback-copy" role="alert"><UsersRound size={16} aria-hidden="true" /><div><strong>Supervisores no disponibles</strong><p>No pudimos cargarlos.</p></div></div>
          <button type="button" className="crm-team-retry" aria-label="Reintentar supervisores" onClick={retryTeams}><RotateCcw size={13} aria-hidden="true" />Reintentar</button>
        </div>}
        {!teamsLoading && !teamsError && !teams.length && <div className="crm-team-status" role="status"><UsersRound size={15} aria-hidden="true" /><span>Sin supervisores disponibles</span></div>}
        {!teamsLoading && !teamsError && teams.map(team => {
          const isSelected = selectedTeams.includes(team.id) || selectedTeams.includes(team.name);
          return (
            <div className={`crm-team-row ${isSelected ? 'is-selected' : ''}`} key={team.id || team.name}><span className="crm-team-checkbox"><FigmaCheckbox checked={isSelected} aria-label={'Incluir ' + team.name}
              onChange={() => setSelectedTeams(prev => {
                const key = team.id;
                const exists = prev.includes(key) || prev.includes(team.name);
                return exists ? prev.filter(t => t !== key && t !== team.name) : [...prev, key];
              })} /></span>
              <NavLink to={routeTo('sales')} onClick={() => {setSelectedTeams([team.id]);onNavigate();}} aria-label={'Vista rápida de ' + team.name} className="crm-team-link"><strong>{team.name}</strong><span>{team.detail}</span></NavLink></div>
          );
        })}
      </section>}
    </div>
  </CrmSidebarPanel>;
}
export function Sidebar({ collapsed, compact, toggleRef, onToggle, onClose, activeArea, contextAvailable = true, settingsTo }) {
  const reduced = useReducedMotion();
  const { user, logout } = useAdminSession();
  const onNavigate = () => { if (compact) onClose(); };
  const context=moduleContext(activeArea);
  const profile=profilePresentation(user);
  const navigation = areas;
  return <div className="crm-sidebar-slot" data-collapsed={collapsed} data-compact={compact}>
    <CrmModuleRail areas={navigation} activeArea={activeArea} contextAvailable={contextAvailable} contextLabel={context?.label} contextId={context?.id} profileName={profile.name} profileImageSrc={profile.avatarUrl} profileEmail={profile.email} profileRole={profile.role} onLogout={logout} home={routeTo('home')} collapsed={collapsed} compact={compact} toggleRef={toggleRef} onToggle={onToggle} onNavigate={onNavigate} settingsTo={settingsTo} />
    <CrmMotion><AnimatePresence>{contextAvailable && compact && !collapsed && <MotionButton key="backdrop" type="button" className="crm-sidebar-backdrop" tabIndex={-1} aria-label={'Cerrar menú de '+context?.label} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .24 }} onClick={onClose} />}
      {contextAvailable && !collapsed && <SalesContextPanel key="sales-context" compact={compact} onToggle={onToggle} onClose={onClose} onNavigate={onNavigate}/>}</AnimatePresence></CrmMotion>
  </div>;
}
export function AppLayout({ children }) {
  const location=useLocation();
  const activeArea=activeModule(location);
  const context=moduleContext(activeArea);
  const contextAvailable=!!context;
  const {user}=useAdminSession();
  const supervisorsEnabled=needsSalesSupervisors(location)&&hasCapability(user,'personal:administrar');
  const storageKey=preferenceKey(user.id,PREFERENCE_KEY);
  const staffStorageKey=preferenceKey(user.id,'dealerhub_staff_sidebar_v1');
  const profileStorageKey=preferenceKey(user.id,'dealerhub_profile_sidebar_v1');
  const agendaStorageKey=preferenceKey(user.id,'dealerhub_agenda_sidebar_v1');
  const operationsStorageKey=preferenceKey(user.id,'dealerhub_operations_sidebar_v1');
  const activeStorageKey=({sales:storageKey,staff:staffStorageKey,profile:profileStorageKey,agenda:agendaStorageKey,operations:operationsStorageKey})[activeArea]??storageKey;
  const compact = useSyncExternalStore(subscribeCompact, getCompactSnapshot, () => false);
  const [collapsedAreas,setCollapsedAreas]=useState(()=>{
    try{return {sales:sessionStorage.getItem(storageKey)==='collapsed',staff:sessionStorage.getItem(staffStorageKey)==='collapsed',profile:sessionStorage.getItem(profileStorageKey)==='collapsed',agenda:sessionStorage.getItem(agendaStorageKey)==='collapsed',operations:sessionStorage.getItem(operationsStorageKey)==='collapsed'};}catch{return {};}
  });
  const desktopCollapsed=collapsedAreas[activeArea]??false;
  const [mobileOpen, setMobileOpen] = useState(false);
  const teamsQuery = useVentasQuery('listarEquipos',[],{enabled:supervisorsEnabled});
  const teams = useMemo(() => teamsQuery.data ?? [], [teamsQuery.data]);
  const [selection, setSelection] = useState(null);
  const selectedTeams = useMemo(() => selection ?? teams.map(t => t.id), [selection, teams]);
  const setSelectedTeams = value => setSelection(prev => typeof value === 'function' ? value(prev ?? teams.map(t => t.id)) : value);
  const teamsLoading = supervisorsEnabled && teamsQuery.isPending;
  const teamsError = supervisorsEnabled ? teamsQuery.error?.message ?? null : null;
  const retryTeams = () => teamsQuery.refetch();
  const toggleRef = useRef(null);
  const collapsed = !contextAvailable || (compact ? !mobileOpen : desktopCollapsed);
  const closeMobile = useCallback(() => { setMobileOpen(false); requestAnimationFrame(() => toggleRef.current?.focus()); }, []);
  function toggle() {
    if (compact) { if (mobileOpen) closeMobile(); else setMobileOpen(true); }
    else {
      const next = !desktopCollapsed; setCollapsedAreas(previous=>({...previous,[activeArea]:next}));
      try { sessionStorage.setItem(activeStorageKey, next ? 'collapsed' : 'expanded'); } catch { /* Keep the current layout when storage is unavailable. */ }
      requestAnimationFrame(() => {
        if (next) toggleRef.current?.focus();
        else document.getElementById(context?.id)?.querySelector('.crm-collapse')?.focus();
      });
    }
  }
  return <CrmSidebarContentProvider><SeguimientoTeamContext.Provider value={{ selectedTeams, setSelectedTeams, teams, teamsLoading, teamsError, retryTeams }}><div className="crm-app-layout" style={{ '--crm-sidebar-width': (compact || collapsed ? RAIL_WIDTH : RAIL_WIDTH + CONTEXT_WIDTH) + 'px' }}>
    <a className="crm-skip-link" href="#crm-main">Saltar al contenido</a>
    <Sidebar collapsed={collapsed} compact={compact} toggleRef={toggleRef} onToggle={toggle} onClose={closeMobile} activeArea={activeArea} contextAvailable={contextAvailable}
      settingsTo={undefined} />
    <main id="crm-main" tabIndex={-1} className="crm-app-main" inert={compact && !collapsed}>{children}</main>
  </div></SeguimientoTeamContext.Provider></CrmSidebarContentProvider>;
}
