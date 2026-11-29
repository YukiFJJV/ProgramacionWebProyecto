import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import {
  PatientDiagnosesPanel,
  PatientFeedback,
  PatientProfileSummary,
  PatientUpdateForm,
} from '../components';
import { updatePatient } from '../api/patientsApi';
import { usePatient } from '../hooks/usePatient';
import { usePatientMutation } from '../hooks/usePatientMutation';
import type { PatientResponseDto } from '../types/patients';

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function PatientDetailsPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const validPatientId =
    patientId && guidPattern.test(patientId) ? patientId : '';
  const { role } = useAuth();
  const { data: loadedPatient, error, isLoading, reload } =
    usePatient(validPatientId);
  const {
    execute: savePatient,
    error: updateError,
    isLoading: isSaving,
  } = usePatientMutation(updatePatient);
  const [updatedPatient, setUpdatedPatient] = useState<PatientResponseDto | null>(
    null,
  );
  const patient =
    updatedPatient?.patientId === validPatientId
      ? updatedPatient
      : loadedPatient;

  if (!validPatientId) {
    return <Navigate to="/patients" replace />;
  }

  async function handleUpdate(request: Parameters<typeof updatePatient>[1]) {
    const result = await savePatient(validPatientId, request);
    if (result) {
      setUpdatedPatient(result);
    }
    return result;
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1000px] space-y-7">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          to="/patients"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a pacientes
        </Link>
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Datos protegidos
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Perfil del paciente
          </h1>
        </header>
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando perfil…
          </p>
        )}
        {error && (
          <div className="space-y-3">
            <PatientFeedback>{error}</PatientFeedback>
            <button
              className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              onClick={reload}
              type="button"
            >
              Reintentar
            </button>
          </div>
        )}
        {patient && (
          <>
            <PatientProfileSummary patient={patient} />
            {(role === 'ADMIN' || role === 'SUPER_ADMIN') && (
              <Link
                className="inline-flex rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                to={`/users/assign-tenant?userId=${encodeURIComponent(patient.user.userId)}`}
              >
                Asignar a una empresa
              </Link>
            )}
            {role === 'PSYCHOLOGIST' && (
              <>
                <Link
                  className="inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
                  to={`/patients/${encodeURIComponent(patient.patientId)}/record`}
                >
                  Consultar expediente
                </Link>
                <PatientDiagnosesPanel patientId={patient.patientId} />
                <PatientUpdateForm
                  error={updateError}
                  isLoading={isSaving}
                  key={patient.patientId}
                  onSubmit={handleUpdate}
                  patient={patient}
                />
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
