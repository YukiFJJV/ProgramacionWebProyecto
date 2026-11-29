import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { SessionPage } from '../../features/auth/pages/SessionPage';
import { UnauthorizedPage } from '../../features/auth/pages/UnauthorizedPage';
import { AUTH_ROLES } from '../../features/auth/types/auth';
import { AssignUserTenantPage } from '../../features/users/pages/AssignUserTenantPage';
import { UserDetailsPage } from '../../features/users/pages/UserDetailsPage';
import { UserRegistrationPage } from '../../features/users/pages/UserRegistrationPage';
import { UsersListPage } from '../../features/users/pages/UsersListPage';
import { TicketCreatePage } from '../../features/tickets/pages/TicketCreatePage';
import { TicketDetailsPage } from '../../features/tickets/pages/TicketDetailsPage';
import { TicketLookupPage } from '../../features/tickets/pages/TicketLookupPage';
import { TenantCreatePage } from '../../features/tenants/pages/TenantCreatePage';
import { TenantDetailsPage } from '../../features/tenants/pages/TenantDetailsPage';
import { TenantRegistrationLinkPage } from '../../features/tenants/pages/TenantRegistrationLinkPage';
import { TenantsListPage } from '../../features/tenants/pages/TenantsListPage';
import { SpecialtiesPage } from '../../features/specialties/pages/SpecialtiesPage';
import { SchedulesPage } from '../../features/schedules/pages/SchedulesPage';
import { ProtectedRoute } from '../../shared/auth/ProtectedRoute';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/users/register" element={<UserRegistrationPage />} />
      <Route
        path="/session"
        element={
          <ProtectedRoute allowedRoles={AUTH_ROLES}>
            <SessionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <UsersListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/assign-tenant"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
            <AssignUserTenantPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:userId"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <UserDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets"
        element={
          <ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPER_ADMIN']}>
            <TicketLookupPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets/create"
        element={
          <ProtectedRoute allowedRoles={['USER']}>
            <TicketCreatePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets/:ticketId"
        element={
          <ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPER_ADMIN']}>
            <TicketDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tenants"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
            <TenantsListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tenants/create"
        element={
          <ProtectedRoute allowedRoles={['USER', 'ADMIN', 'SUPER_ADMIN']}>
            <TenantCreatePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tenants/registration-links"
        element={<TenantRegistrationLinkPage />}
      />
      <Route
        path="/tenants/registration-links/:linkToken"
        element={<TenantRegistrationLinkPage />}
      />
      <Route
        path="/tenants/:tenantId"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
            <TenantDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/specialties"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PSYCHOLOGIST', 'PATIENT']}>
            <SpecialtiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/schedules"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <SchedulesPage />
          </ProtectedRoute>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
