import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppRouter } from './app/routes/AppRouter';
import { AuthProvider } from './shared/auth/AuthContext';
import { AppErrorBoundary } from './shared/ui/AppErrorBoundary';

const pageTitles: Record<string, string> = {
  '/login': 'Iniciar sesión',
  '/session': 'Inicio',
  '/my-profile': 'Mi perfil',
  '/users': 'Usuarios',
  '/users/register': 'Registro de usuario',
  '/users/assign-tenant': 'Afiliar persona',
  '/tickets': 'Tickets',
  '/tickets/create': 'Crear ticket',
  '/tenants': 'Empresas',
  '/tenants/create': 'Registrar empresa',
  '/tenants/registration-links': 'Registro de empresa',
  '/specialties': 'Especialidades',
  '/schedules': 'Horarios',
  '/roles': 'Roles',
  '/records': 'Expedientes',
  '/appointments': 'Citas',
  '/appointments/new': 'Programar cita',
  '/psychologists': 'Psicólogos',
  '/psychologists/register': 'Registrar psicólogo',
  '/psychologists/me': 'Mi perfil profesional',
  '/patients': 'Pacientes',
  '/patients/register': 'Crear perfil de paciente',
  '/patients/assign-tenant': 'Afiliar paciente',
  '/medications': 'Medicamentos',
  '/laboratories': 'Laboratorios',
  '/diagnosis-statuses': 'Estados de diagnóstico',
  '/diagnoses': 'Diagnósticos',
  '/unauthorized': 'Acceso no autorizado',
};

const dynamicPageTitles: Array<{ pattern: RegExp; title: string }> = [
  { pattern: /^\/appointments\/[^/]+\/video-call$/, title: 'Videollamada' },
  { pattern: /^\/users\/[^/]+$/, title: 'Detalle de usuario' },
  { pattern: /^\/tickets\/[^/]+$/, title: 'Detalle de ticket' },
  { pattern: /^\/tenants\/registration-links\/[^/]+$/, title: 'Registro de empresa' },
  { pattern: /^\/tenants\/[^/]+$/, title: 'Detalle de empresa' },
  { pattern: /^\/psychologists\/[^/]+$/, title: 'Perfil profesional' },
  { pattern: /^\/patients\/[^/]+\/record$/, title: 'Expediente clínico' },
  { pattern: /^\/patients\/[^/]+$/, title: 'Detalle de paciente' },
  { pattern: /^\/diagnoses\/[^/]+$/, title: 'Detalle de diagnóstico' },
];

function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const title =
      pageTitles[pathname] ??
      dynamicPageTitles.find(({ pattern }) => pattern.test(pathname))?.title ??
      'PsyLink';
    document.title = `${title} · PsyLink`;
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <DocumentTitle />
      <AuthProvider>
        <AppErrorBoundary>
          <AppRouter />
        </AppErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
