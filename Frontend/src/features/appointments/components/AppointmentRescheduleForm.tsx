import { useEffect, useState, type FormEvent } from 'react';
import { getPsychologists } from '../../psychologists/api/psychologistsApi';
import type { PsychologistSummaryResponseDto } from '../../psychologists/types/psychologists';
import { useAuth } from '../../../shared/auth/AuthContext';
import type {
  AppointmentResponseDto,
  AppointmentSlotSelection,
  AppointmentUpdateRequestDto,
} from '../types/appointments';
import { AppointmentFeedback } from './AppointmentFeedback';
import { AppointmentSlotPicker } from './AppointmentSlotPicker';

interface AppointmentRescheduleFormProps {
  appointment: AppointmentResponseDto;
  error: string | null;
  isLoading: boolean;
  onCancel: () => void;
  onSubmit: (
    appointmentId: string,
    request: AppointmentUpdateRequestDto,
  ) => Promise<boolean>;
}

function getDurationMinutes(startsAt: string, endsAt: string): number {
  const toMinutes = (value: string) => {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  };
  return Math.max(1, toMinutes(endsAt) - toMinutes(startsAt));
}

export function AppointmentRescheduleForm({
  appointment,
  error,
  isLoading,
  onCancel,
  onSubmit,
}: AppointmentRescheduleFormProps) {
  const [selection, setSelection] = useState<AppointmentSlotSelection | null>(null);
  const [psychologistId, setPsychologistId] = useState(
    appointment.psychologistId,
  );
  const [psychologists, setPsychologists] = useState<
    PsychologistSummaryResponseDto[]
  >([]);
  const [psychologistError, setPsychologistError] = useState<string | null>(null);
  const { role } = useAuth();

  useEffect(() => {
    if (role !== 'PATIENT') {
      return;
    }

    const controller = new AbortController();
    getPsychologists(
      {
        page: 1,
        pageSize: 100,
        sortBy: 'firstName',
        sortDirection: 'asc',
      },
      controller.signal,
    )
      .then((page) => setPsychologists(page.items))
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setPsychologistError(
            requestError instanceof Error
              ? requestError.message
              : 'No se pudo cargar la lista de psicólogos.',
          );
        }
      });

    return () => controller.abort();
  }, [role]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selection) {
      return;
    }

    await onSubmit(appointment.appointmentId, {
      ...(role === 'PATIENT' ? { psychologistId } : {}),
      dateAt: selection.dateAt,
      startsAt: selection.startsAt,
      endsAt: selection.endsAt,
    });
  }

  return (
    <form
      className="mt-5 space-y-4 border-t border-outline-variant pt-5"
      onSubmit={handleSubmit}
    >
      <div>
        <h3 className="font-semibold text-on-surface">Elegir nuevo horario</h3>
        <p className="mt-1 text-sm leading-6 text-on-surface-variant">
          El paciente puede reagendar cada cita una sola vez; la API verificará
          también el estado y la disponibilidad antes de guardar.
        </p>
      </div>
      {role === 'PATIENT' && (
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Psicólogo
          <select
            className="rounded-lg bg-surface-container-low px-4 py-3 font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
            onChange={(event) => {
              setPsychologistId(event.target.value);
              setSelection(null);
            }}
            value={psychologistId}
          >
            {psychologists.map((psychologist) => (
              <option
                key={psychologist.psychologistId}
                value={psychologist.psychologistId}
              >
                {psychologist.firstName} {psychologist.lastName}
                {psychologist.specialty
                  ? ` — ${psychologist.specialty.specialtyName}`
                  : ''}
              </option>
            ))}
          </select>
        </label>
      )}
      {psychologistError && (
        <AppointmentFeedback>{psychologistError}</AppointmentFeedback>
      )}
      <AppointmentSlotPicker
        excludeAppointmentId={
          psychologistId === appointment.psychologistId
            ? appointment.appointmentId
            : undefined
        }
        key={psychologistId}
        defaultDate={appointment.dateAt}
        defaultDurationMinutes={getDurationMinutes(
          appointment.startsAt,
          appointment.endsAt,
        )}
        onSelectionChange={setSelection}
        psychologistId={psychologistId}
      />
      {error && <AppointmentFeedback>{error}</AppointmentFeedback>}
      <div className="flex flex-wrap gap-3">
        <button
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading || !selection}
          type="submit"
        >
          {isLoading ? 'Guardando…' : 'Confirmar reagendamiento'}
        </button>
        <button
          className="rounded-lg bg-surface-container px-5 py-2.5 text-sm font-semibold text-primary"
          disabled={isLoading}
          onClick={onCancel}
          type="button"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
