import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createRecord } from '../api/recordsApi';
import { useRecordMutation } from '../hooks/useRecordMutation';
import { useRecordAppointmentCandidates } from '../hooks/useRecordAppointmentCandidates';
import type {
  RecordAppointmentCandidateDto,
  RecordCreateRequestDto,
  RecordDetailResponseDto,
} from '../types/records';
import { RecordFeedback } from './RecordFeedback';
import { RecordField } from './RecordField';
import { usePatients } from '../../patients/hooks/usePatients';

interface RecordCreateFormProps {
  onCreated: (recordId: string) => void;
}

interface CandidateFilters {
  patientName: string;
  patientEmail: string;
  dateAt: string;
}

export function RecordCreateForm({ onCreated }: RecordCreateFormProps) {
  const [patientSearch, setPatientSearch] = useState('');
  const [debouncedPatientSearch, setDebouncedPatientSearch] = useState('');
  const [patientId, setPatientId] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [selectedCandidate, setSelectedCandidate] =
    useState<RecordAppointmentCandidateDto | null>(null);
  const [riskScore, setRiskScore] = useState('0');
  const [candidateFilters, setCandidateFilters] = useState<CandidateFilters>({
    patientName: '',
    patientEmail: '',
    dateAt: '',
  });
  const [debouncedCandidateFilters, setDebouncedCandidateFilters] =
    useState(candidateFilters);
  const [candidatePage, setCandidatePage] = useState(1);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedPatientSearch(patientSearch),
      300,
    );
    return () => window.clearTimeout(timeout);
  }, [patientSearch]);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedCandidateFilters(candidateFilters),
      300,
    );
    return () => window.clearTimeout(timeout);
  }, [candidateFilters]);

  const patientQuery = useMemo(
    () => ({
      search: debouncedPatientSearch,
      page: 1,
      pageSize: 100,
      sortBy: 'firstName' as const,
      sortDirection: 'asc' as const,
    }),
    [debouncedPatientSearch],
  );
  const patients = usePatients(patientQuery);
  const candidateQuery = useMemo(
    () => ({
      ...(debouncedCandidateFilters.patientName.trim()
        ? { patientName: debouncedCandidateFilters.patientName.trim() }
        : {}),
      ...(debouncedCandidateFilters.patientEmail.trim()
        ? { patientEmail: debouncedCandidateFilters.patientEmail.trim() }
        : {}),
      ...(debouncedCandidateFilters.dateAt
        ? { dateAt: debouncedCandidateFilters.dateAt }
        : {}),
      page: candidatePage,
      pageSize: 10,
    }),
    [candidatePage, debouncedCandidateFilters],
  );
  const hasCandidateFilters = Boolean(
    candidateQuery.patientName || candidateQuery.patientEmail || candidateQuery.dateAt,
  );
  const candidates = useRecordAppointmentCandidates(
    candidateQuery,
    hasCandidateFilters,
  );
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
      appointmentId: appointmentId || null,
      riskScore: Number(riskScore),
    });

    if (record) {
      onCreated(record.recordId);
    }
  }

  function updateCandidateFilter(
    filter: keyof CandidateFilters,
    value: string,
  ) {
    setCandidateFilters((current) => ({ ...current, [filter]: value }));
    setCandidatePage(1);
  }

  function selectCandidate(candidate: RecordAppointmentCandidateDto) {
    setPatientId(candidate.patientId);
    setPatientSearch(candidate.patientEmail);
    setAppointmentId(candidate.appointmentId);
    setSelectedCandidate(candidate);
  }

  const listedPatients = patients.data?.items ?? [];
  const selectedPatientIsListed = listedPatients.some(
    (patient) => patient.patientId === patientId,
  );

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Nuevo expediente
      </p>
      <h2 className="mt-2 font-editorial text-2xl tracking-tight">
        Crear expediente clínico
      </h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        Selecciona un paciente con relación asistencial activa. La cita de
        videollamada es opcional; al asociarla, la API verifica que se haya
        iniciado y finalizado.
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
              setAppointmentId('');
              setSelectedCandidate(null);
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
              onChange={(event) => {
                setPatientId(event.target.value);
                setAppointmentId('');
                setSelectedCandidate(null);
              }}
              required
              value={patientId}
            >
              <option value="">Selecciona un paciente</option>
              {selectedCandidate &&
                !selectedPatientIsListed &&
                patientId === selectedCandidate.patientId && (
                  <option value={selectedCandidate.patientId}>
                    {selectedCandidate.patientName} — {selectedCandidate.patientEmail}
                  </option>
                )}
              {listedPatients.map((patient) => (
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

        <fieldset className="space-y-4 rounded-xl border border-outline-variant p-4">
          <legend className="px-2 text-sm font-semibold text-on-surface">
            Buscar cita de videollamada (opcional)
          </legend>
          <p className="text-sm text-on-surface-variant">
            Busca por nombre, correo o fecha. Solo aparecen citas con una
            videollamada iniciada y finalizada.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <RecordField htmlFor="record-candidate-name" label="Nombre">
              <input
                autoComplete="off"
                className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
                id="record-candidate-name"
                onChange={(event) =>
                  updateCandidateFilter('patientName', event.target.value)
                }
                placeholder="Nombre o apellidos"
                value={candidateFilters.patientName}
              />
            </RecordField>
            <RecordField htmlFor="record-candidate-email" label="Correo">
              <input
                autoComplete="off"
                className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
                id="record-candidate-email"
                onChange={(event) =>
                  updateCandidateFilter('patientEmail', event.target.value)
                }
                placeholder="correo@ejemplo.com"
                type="search"
                value={candidateFilters.patientEmail}
              />
            </RecordField>
            <RecordField htmlFor="record-candidate-date" label="Fecha de cita">
              <input
                className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
                id="record-candidate-date"
                onChange={(event) =>
                  updateCandidateFilter('dateAt', event.target.value)
                }
                type="date"
                value={candidateFilters.dateAt}
              />
            </RecordField>
          </div>
          {candidates.isLoading && (
            <p className="text-sm text-on-surface-variant">
              Buscando citas…
            </p>
          )}
          {candidates.error && <RecordFeedback>{candidates.error}</RecordFeedback>}
          {!hasCandidateFilters && (
            <p className="text-sm text-on-surface-variant">
              Indica al menos un criterio para buscar citas.
            </p>
          )}
          {hasCandidateFilters &&
            !candidates.isLoading &&
            !candidates.error &&
            candidates.data?.items.length === 0 && (
              <p className="text-sm text-on-surface-variant">
                No se encontraron citas elegibles.
              </p>
            )}
          {candidates.data && candidates.data.items.length > 0 && (
            <ul className="space-y-2" aria-label="Citas elegibles">
              {candidates.data.items.map((candidate) => (
                <li key={candidate.appointmentId}>
                  <button
                    aria-pressed={appointmentId === candidate.appointmentId}
                    className="w-full rounded-lg border border-outline-variant px-4 py-3 text-left text-sm transition-colors hover:bg-surface-container-low aria-pressed:border-primary aria-pressed:bg-primary/5"
                    onClick={() => selectCandidate(candidate)}
                    type="button"
                  >
                    <span className="block font-semibold text-on-surface">
                      {candidate.patientName} — {candidate.patientEmail}
                    </span>
                    <span className="mt-1 block text-on-surface-variant">
                      {candidate.dateAt} · {candidate.startsAt.slice(0, 5)}–
                      {candidate.endsAt.slice(0, 5)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {candidates.data && candidates.data.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <button
                className="rounded-md px-3 py-2 text-primary disabled:opacity-50"
                disabled={!candidates.data.hasPrevious || candidates.isLoading}
                onClick={() => setCandidatePage((page) => page - 1)}
                type="button"
              >
                Anterior
              </button>
              <span className="text-on-surface-variant">
                Página {candidates.data.page} de {candidates.data.totalPages}
              </span>
              <button
                className="rounded-md px-3 py-2 text-primary disabled:opacity-50"
                disabled={!candidates.data.hasNext || candidates.isLoading}
                onClick={() => setCandidatePage((page) => page + 1)}
                type="button"
              >
                Siguiente
              </button>
            </div>
          )}
          {selectedCandidate && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-on-surface-variant">
                Cita seleccionada: {selectedCandidate.dateAt} a las{' '}
                {selectedCandidate.startsAt.slice(0, 5)} para{' '}
                {selectedCandidate.patientName}.
              </p>
              <button
                className="rounded-md px-3 py-2 text-sm text-primary hover:bg-surface-container-low"
                onClick={() => {
                  setAppointmentId('');
                  setSelectedCandidate(null);
                }}
                type="button"
              >
                Quitar cita
              </button>
            </div>
          )}
        </fieldset>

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
          disabled={isLoading || !patientId}
          type="submit"
        >
          {isLoading ? 'Creando expediente…' : 'Crear expediente'}
        </button>
      </form>
    </section>
  );
}
