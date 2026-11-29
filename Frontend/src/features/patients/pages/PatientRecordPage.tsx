import { Link, Navigate, useParams } from 'react-router-dom';
import { PatientFeedback, PatientRecordDetails } from '../components';
import { usePatientRecord } from '../hooks/usePatientRecord';

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function PatientRecordPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const validPatientId =
    patientId && guidPattern.test(patientId) ? patientId : '';
  const { data, error, isLoading } = usePatientRecord(validPatientId);

  if (!validPatientId) {
    return <Navigate to="/patients" replace />;
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1100px] space-y-7">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          to={`/patients/${encodeURIComponent(validPatientId)}`}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver al perfil
        </Link>
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando expediente clínico…
          </p>
        )}
        {error && <PatientFeedback>{error}</PatientFeedback>}
        {data && data.riskScore === 3 && (
          <Link
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
            to={`/appointments/new?patientId=${encodeURIComponent(data.patient.patientId)}`}
          >
            Programar atención urgente
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              event_available
            </span>
          </Link>
        )}
        {data && <PatientRecordDetails record={data} />}
      </div>
    </main>
  );
}
