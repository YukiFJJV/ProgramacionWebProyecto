import { lazy, Suspense } from 'react';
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
import { RolesPage } from '../../features/roles/pages/RolesPage';
import { RecordsPage } from '../../features/records/pages/RecordsPage';
import { PsychologistsListPage } from '../../features/psychologists/pages/PsychologistsListPage';
import { PsychologistMePage } from '../../features/psychologists/pages/PsychologistMePage';
import { PsychologistProfilePage } from '../../features/psychologists/pages/PsychologistProfilePage';
import { PsychologistRegistrationPage } from '../../features/psychologists/pages/PsychologistRegistrationPage';
import { PatientsListPage } from '../../features/patients/pages/PatientsListPage';
import { PatientRegistrationPage } from '../../features/patients/pages/PatientRegistrationPage';
import { PatientDetailsPage } from '../../features/patients/pages/PatientDetailsPage';
import { PatientTenantAssignmentPage } from '../../features/patients/pages/PatientTenantAssignmentPage';
import { PatientRecordPage } from '../../features/patients/pages/PatientRecordPage';
import { MedicationsPage } from '../../features/medications/pages/MedicationsPage';
import { LaboratoriesPage } from '../../features/laboratories/pages/LaboratoriesPage';
import { DiagnosisStatusesPage } from '../../features/diagnosis-statuses/pages/DiagnosisStatusesPage';
import { DiagnosesPage } from '../../features/diagnoses/pages/DiagnosesPage';
import { ProtectedRoute } from '../../shared/auth/ProtectedRoute';

const AppointmentsPage = lazy(() =>
  import('../../features/appointments/pages/AppointmentsPage').then(
    (module) => ({ default: module.AppointmentsPage }),
  ),
);
const AppointmentBookingPage = lazy(() =>
  import('../../features/appointments/pages/AppointmentBookingPage').then(
    (module) => ({ default: module.AppointmentBookingPage }),
  ),
);
const DiagnosisDetailsPage = lazy(() =>
  import('../../features/diagnoses/pages/DiagnosisDetailsPage').then(
    (module) => ({ default: module.DiagnosisDetailsPage }),
  ),
);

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
      <Route
        path="/roles"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <RolesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/records"
        element={
          <ProtectedRoute allowedRoles={['PSYCHOLOGIST']}>
            <RecordsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/appointments"
        element={
          <ProtectedRoute
            allowedRoles={['ADMIN', 'PSYCHOLOGIST', 'PATIENT']}
          >
            <Suspense
              fallback={
                <p aria-live="polite" className="p-8 text-sm text-on-surface-variant">
                  Cargando agenda…
                </p>
              }
            >
              <AppointmentsPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/appointments/new"
        element={
          <ProtectedRoute allowedRoles={['PSYCHOLOGIST', 'PATIENT']}>
            <Suspense
              fallback={
                <p aria-live="polite" className="p-8 text-sm text-on-surface-variant">
                  Preparando la cita…
                </p>
              }
            >
              <AppointmentBookingPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/psychologists"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PATIENT', 'PSYCHOLOGIST']}>
            <PsychologistsListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/psychologists/register"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <PsychologistRegistrationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/psychologists/me"
        element={
          <ProtectedRoute allowedRoles={['PSYCHOLOGIST']}>
            <PsychologistMePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/psychologists/:psychologistId"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PATIENT', 'PSYCHOLOGIST']}>
            <PsychologistProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PSYCHOLOGIST']}>
            <PatientsListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/register"
        element={
          <ProtectedRoute allowedRoles={['PATIENT']}>
            <PatientRegistrationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/assign-tenant"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
            <PatientTenantAssignmentPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/:patientId/record"
        element={
          <ProtectedRoute allowedRoles={['PSYCHOLOGIST']}>
            <PatientRecordPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients/:patientId"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PSYCHOLOGIST']}>
            <PatientDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/medications"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PSYCHOLOGIST']}>
            <MedicationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/laboratories"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <LaboratoriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/diagnosis-statuses"
        element={
          <ProtectedRoute allowedRoles={['PSYCHOLOGIST']}>
            <DiagnosisStatusesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/diagnoses"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PSYCHOLOGIST']}>
            <DiagnosesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/diagnoses/:diagnosisId"
        element={
          <ProtectedRoute allowedRoles={['ADMIN', 'PSYCHOLOGIST']}>
            <Suspense
              fallback={
                <p
                  aria-live="polite"
                  className="p-8 text-sm text-on-surface-variant"
                >
                  Cargando diagnóstico…
                </p>
              }
            >
              <DiagnosisDetailsPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
