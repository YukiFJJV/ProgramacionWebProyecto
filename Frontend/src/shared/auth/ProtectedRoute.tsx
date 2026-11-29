import { lazy, Suspense, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import type { AuthRole } from '../../features/auth/types/auth';

const AppShell = lazy(() =>
  import('../../app/layout/AppShell').then((module) => ({
    default: module.AppShell,
  })),
);

interface ProtectedRouteProps {
  allowedRoles: readonly AuthRole[];
  children: ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { isAuthenticated, role, signOut } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated && role !== null) {
      signOut();
    }
  }, [isAuthenticated, role, signOut]);

  if (!isAuthenticated || role === null) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <Suspense
      fallback={
        <div
          aria-live="polite"
          className="min-h-screen bg-background p-8 text-sm text-on-surface-variant"
        >
          Preparando tu espacio…
        </div>
      }
    >
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
