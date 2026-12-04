import { useMemo, useState, type FormEvent } from 'react';
import { createRecord } from '../api/recordsApi';
import { useRecordMutation } from '../hooks/useRecordMutation';
import type {
  RecordCreateRequestDto,
  RecordDetailResponseDto,
} from '../types/records';
import { RecordFeedback } from './RecordFeedback';
import { RecordField } from './RecordField';
import { usePatients } from '../../patients/hooks/usePatients';

interface RecordCreateFormProps {
  onCreated: (recordId: string) => void;
}

const guidPattern = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

export function RecordCreateForm({ onCreated }: RecordCreateFormProps) {
  const [patientSearch, setPatientSearch] = useState('');
  const [patientId, setPatientId] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [riskScore, setRiskScore] = useState('0');
  const patientQuery = useMemo(
    () => ({
      search: patientSearch,
      page: 1,
      pageSize: 100,
      sortBy: 'firstName' as const,
      sortDirection: 'asc' as const,
    }),
    [patientSearch],
  );
  const patients = usePatients(patientQuery);
  const {
    execute,
    error,
    isLoading,
  } = useRecordMutation<
    RecordDetailResponseDto,
    [RecordCreateRequestDto]
  >(createRecord);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const record = await execute({
      patientId: patientId.trim(),
      appointmentId: appointmentId.trim() || null,
      riskScore: Number(riskScore),
    });

    if (record) {
      onCreated(record.recordId);
    }
  }

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Nuevo expediente
      </p>
      <h2 className="mt-2 font-editorial text-2xl tracking-tight">
        Crear expediente clínico
      </h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        Ingresa los identificadores existentes. La API verifica la relación
        asistencial y la cita asociada.
      </p>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <RecordField htmlFor="record-patient-search" label="Buscar paciente">
          <input
            autoComplete="off"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="record-patient-search"
            onChange={(event) => {
              setPatientSearch(event.target.value);
              setPatientId('');
            }}
            placeholder="Nombre o correo"
            value={patientSearch}
          />
        </RecordField>
        <RecordField htmlFor="record-patient-id" label="Paciente">
          {patients.isLoading ? (
            <p className="text-sm text-on-surface-variant">Cargando pacientes…</p>
          ) : patients.error ? (
            <RecordFeedback>{patients.error}</RecordFeedback>
          ) : (
            <select
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="record-patient-id"
              onChange={(event) => setPatientId(event.target.value)}
              required
              value={patientId}
            >
              <option value="">Selecciona un paciente</option>
              {patients.data?.items.map((patient) => (
                <option key={patient.patientId} value={patient.patientId}>
                  {patient.user.firstName} {patient.user.lastName} — {patient.user.email}
                </option>
              ))}
            </select>
          )}
          {patients.data && patients.data.items.length === 0 && !patients.isLoading && (
            <p className="mt-2 text-sm text-on-surface-variant">
              No hay pacientes disponibles para crear expediente.
            </p>
          )}
        </RecordField>
        <RecordField
          htmlFor="record-appointment-id"
          label="ID de la cita (opcional)"
          hint="Déjalo vacío si el expediente no se origina en una cita."
        >
          <input
            autoComplete="off"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="record-appointment-id"
            onChange={(event) => setAppointmentId(event.target.value)}
            pattern={guidPattern}
            title="Ingresa un UUID válido o deja el campo vacío."
            value={appointmentId}
          />
        </RecordField>
        <RecordField htmlFor="record-risk-score" label="Nivel de riesgo">
          <select
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="record-risk-score"
            onChange={(event) => setRiskScore(event.target.value)}
            value={riskScore}
          >
            <option value="0">0 — Primera cita o reevaluación</option>
            <option value="1">1 — Bajo</option>
            <option value="2">2 — Medio</option>
            <option value="3">3 — Urgente</option>
          </select>
        </RecordField>
        {error && <RecordFeedback>{error}</RecordFeedback>}
        <button
          className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Creando expediente…' : 'Crear expediente'}
        </button>
      </form>
    </section>
  );
}
