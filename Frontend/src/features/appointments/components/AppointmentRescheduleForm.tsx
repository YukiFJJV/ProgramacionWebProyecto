import { useState, type FormEvent } from 'react';
import type {
  AppointmentResponseDto,
  AppointmentSlotSelection,
  AppointmentUpdateRequestDto,
} from '../types/appointments';
import { AppointmentFeedback } from './AppointmentFeedback';
import { AppointmentSlotPicker } from './AppointmentSlotPicker';
import { appointmentRescheduleSchema } from '../schemas/appointment.schema';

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
  const psychologistId = appointment.psychologistId;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selection) {
      return;
    }
    const result = appointmentRescheduleSchema.safeParse(selection);
    if (!result.success) {
      return;
    }

    await onSubmit(appointment.appointmentId, {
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
