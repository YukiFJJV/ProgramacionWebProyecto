import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { SessionPage } from '../../features/auth/pages/SessionPage';
import { UnauthorizedPage } from '../../features/auth/pages/UnauthorizedPage';
import { AUTH_ROLES } from '../../features/auth/types/auth';
import { ProtectedRoute } from '../../shared/auth/ProtectedRoute';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/session"
        element={
          <ProtectedRoute allowedRoles={AUTH_ROLES}>
            <SessionPage />
          </ProtectedRoute>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
