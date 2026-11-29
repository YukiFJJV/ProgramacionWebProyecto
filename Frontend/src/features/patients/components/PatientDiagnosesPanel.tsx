import { useState, type FormEvent } from 'react';
import { usePatientDiagnoses } from '../hooks/usePatientDiagnoses';
import { usePatientMutation } from '../hooks/usePatientMutation';
import { upsertPatientDiagnosis } from '../api/patientsApi';
import { PatientFeedback } from './PatientFeedback';

interface PatientDiagnosesPanelProps {
  patientId: string;
}

export function PatientDiagnosesPanel({
  patientId,
}: PatientDiagnosesPanelProps) {
  const { data, error, isLoading, reload } = usePatientDiagnoses(patientId);
  const {
    execute: saveDiagnosis,
    error: saveError,
    isLoading: isSaving,
  } = usePatientMutation(upsertPatientDiagnosis);
  const [diagnosisId, setDiagnosisId] = useState('');
  const [statusId, setStatusId] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(false);
    const result = await saveDiagnosis(
      patientId,
      diagnosisId.trim(),
      { statusId: statusId.trim(), notes: null },
    );
    if (result) {
      setSuccess(true);
      setDiagnosisId('');
      setStatusId('');
      reload();
    }
  }

  return (
    <section className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Seguimiento clínico
        </p>
        <h2 className="mt-2 font-editorial text-2xl tracking-tight text-on-surface">
          Diagnósticos y estado
        </h2>
      </div>
      {isLoading && (
        <p aria-live="polite" className="text-sm text-on-surface-variant">
          Cargando diagnósticos…
        </p>
      )}
      {error && <PatientFeedback>{error}</PatientFeedback>}
      {data && (
        <ul className="space-y-3">
          {data.length === 0 && (
            <li className="rounded-lg bg-surface-container-low p-4 text-sm text-on-surface-variant">
              No hay diagnósticos registrados.
            </li>
          )}
          {data.map((item) => (
            <li
              className="rounded-lg bg-surface-container-low p-4"
              key={item.diagnosis.diagnosisId}
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  <h3 className="font-semibold text-on-surface">
                    {item.diagnosis.name}
                  </h3>
                  {item.diagnosis.description && (
                    <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                      {item.diagnosis.description}
                    </p>
                  )}
                </div>
                <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed">
                  {item.status.name}
                </span>
              </div>
              <p className="mt-3 text-xs tabular-nums text-outline">
                Actualizado: {new Date(item.updatedAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
      <form
        className="grid gap-4 border-t border-outline-variant pt-5 sm:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <div className="sm:col-span-2">
          <h3 className="font-semibold text-on-surface">
            Registrar o actualizar estado
          </h3>
          <p className="mt-1 text-sm text-on-surface-variant">
            Ingresa los IDs proporcionados por el sistema clínico. Este
            endpoint no admite notas de diagnóstico.
          </p>
        </div>
        {saveError && (
          <div className="sm:col-span-2">
            <PatientFeedback>{saveError}</PatientFeedback>
          </div>
        )}
        {success && (
          <div className="sm:col-span-2">
            <PatientFeedback tone="success">
              Se guardó el estado del diagnóstico.
            </PatientFeedback>
          </div>
        )}
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          ID del diagnóstico
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setDiagnosisId(event.target.value)}
            required
            value={diagnosisId}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          ID del estado
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setStatusId(event.target.value)}
            required
            value={statusId}
          />
        </label>
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60 sm:col-span-2"
          disabled={isSaving}
          type="submit"
        >
          {isSaving ? 'Guardando…' : 'Guardar estado'}
        </button>
      </form>
    </section>
  );
}
