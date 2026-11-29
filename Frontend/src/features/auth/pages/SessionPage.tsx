import { Navigate } from 'react-router-dom';
import { SessionDashboard } from '../components';
import { useAuth } from '../../../shared/auth/AuthContext';

export function SessionPage() {
  const { role, user } = useAuth();

  if (!user || !role) {
    return <Navigate to="/login" replace />;
  }

  return <SessionDashboard role={role} user={user} />;
}
