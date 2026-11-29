import { Link } from 'react-router-dom';
import { assignPatientToTenant } from '../api/patientsApi';
import { PatientTenantAssignmentForm } from '../components';
import { usePatientMutation } from '../hooks/usePatientMutation';

export function PatientTenantAssignmentPage() {
  const {
    execute: assignTenant,
    error,
    isLoading,
  } = usePatientMutation(assignPatientToTenant);

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[760px] space-y-7">
        <header>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/session"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            Volver a mi sesión
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Administración de tenant
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Afiliar paciente a empresa
          </h1>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">
            La API verifica que el paciente pueda asociarse al tenant indicado.
          </p>
        </header>
        <PatientTenantAssignmentForm
          error={error}
          isLoading={isLoading}
          onSubmit={assignTenant}
        />
      </div>
    </main>
  );
}
