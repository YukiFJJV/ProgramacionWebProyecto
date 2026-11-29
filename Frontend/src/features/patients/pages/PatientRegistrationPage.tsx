import { Link, useNavigate } from 'react-router-dom';
import { PatientRegistrationForm } from '../components';
import { usePatientMutation } from '../hooks/usePatientMutation';
import { registerPatient } from '../api/patientsApi';
import type { PatientCreateRequestDto } from '../types/patients';

export function PatientRegistrationPage() {
  const navigate = useNavigate();
  const {
    execute: createPatient,
    error,
    isLoading,
  } = usePatientMutation(registerPatient);

  async function handleSubmit(request: PatientCreateRequestDto) {
    const patient = await createPatient(request);
    if (patient) {
      navigate('/session', { replace: true });
    }

    return patient;
  }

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
            Bienestar y cuidado
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Crear perfil de paciente
          </h1>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">
            El perfil se vincula automáticamente a tu identidad autenticada.
          </p>
        </header>
        <PatientRegistrationForm
          error={error}
          isLoading={isLoading}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}
