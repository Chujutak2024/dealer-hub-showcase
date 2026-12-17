import { canOpenRoute } from '../core/auth/workspaceAccess.js';
import { lazy, Suspense, useState } from 'react';
import { CrmNotice } from '../core/ui/feedback/CrmNotice.jsx';
import { PersonDisplayProvider } from '../core/context/PersonDisplayProvider.jsx';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppLayout } from './AppLayout.jsx';
import { ToastProvider } from '../core/context/ToastContext.jsx';
import { AppearanceProvider } from '../core/theme/AppearanceProvider.jsx';
import { CrmFeedback } from '../core/ui/CrmFeedback.jsx';
import { AdminSessionProvider } from '../core/auth/AdminSessionProvider.jsx';
import { useAdminSession } from '../core/auth/adminSessionContext.js';
import { routes, routeTo, workspaceLocation } from './routes.js';
import { LandingPage } from '../modules/showcase/LandingPage.jsx';

// Public showcase: Inicio (/), Dashboard (/dashboard) and limited Portabilidad (/ventas).
const DashboardPage = lazy(() => import('../modules/showcase/DashboardPage.jsx').then(m => ({ default: m.DashboardPage })));
const SeguimientoPage = lazy(() => import('../modules/ventas/seguimiento/page.jsx').then(m => ({ default: m.SeguimientoPage })));
const RegistrarVentaPage = lazy(() => import('../modules/ventas/seguimiento/pantallas-apoyo/registrar-venta/page.jsx').then(m => ({ default: m.RegistrarVentaPage })));
const DetalleOrdenPage = lazy(() => import('../modules/ventas/seguimiento/pantallas-apoyo/detalle-orden/page.jsx').then(m => ({ default: m.DetalleOrdenPage })));
const pages = { dashboard: DashboardPage, seguimiento: SeguimientoPage };

function RoutedApp() {
  const location = useLocation();
  const { user } = useAdminSession();
  const [registrationNotice, setRegistrationNotice] = useState(null);
  const background = workspaceLocation(location);
  const notFound = <CrmFeedback title="Pantalla no disponible" to={routeTo('dashboard')}>Este módulo no forma parte de la demostración pública.</CrmFeedback>;

  return (
    <AppLayout>
      <Suspense fallback={<div className="crm-route-loading" role="status" aria-live="polite">Cargando pantalla…</div>}>
        <Routes location={background}>
          {routes.filter(r => r.id !== 'home').map(route => {
            const Page = pages[route.page];
            const allowed = route.page === 'dashboard' || canOpenRoute(user, route);
            return (
              <Route
                key={route.id}
                path={route.path}
                element={route.redirect ? <Navigate to={routeTo(route.redirect)} replace /> : allowed && Page ? <Page view={route.view} mode={route.mode} /> : notFound}
              />
            );
          })}
          <Route path="*" element={notFound} />
        </Routes>
      </Suspense>
      <Suspense fallback={<div className="crm-route-loading" role="status">Cargando detalle…</div>}>
        <Routes>
          {routes.filter(route => canOpenRoute(user, route) && route.overlay).map(route => (
            <Route
              key={route.id}
              path={route.path}
              element={
                route.overlay === 'register'
                  ? <RegistrarVentaPage drawer onRegistered={() => setRegistrationNotice({ type: 'success', title: 'Portabilidad registrada (demo local)', description: 'Los cambios se guardan solo en esta pestaña.' })} />
                  : <DetalleOrdenPage />
              }
            />
          ))}
          <Route path="*" element={null} />
        </Routes>
      </Suspense>
      <CrmNotice notice={registrationNotice} onClose={() => setRegistrationNotice(null)} />
    </AppLayout>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="*"
          element={
            <AdminSessionProvider>
              <AppearanceProvider>
                <ToastProvider>
                  <PersonDisplayProvider>
                    <RoutedApp />
                  </PersonDisplayProvider>
                </ToastProvider>
              </AppearanceProvider>
            </AdminSessionProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
