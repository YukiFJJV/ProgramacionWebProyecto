import { useState, type FormEvent } from 'react';
import { createPsychologistSchedule } from '../api/psychologistsApi';
import { usePsychologistMutation } from '../hooks/usePsychologistMutation';
import type {
  ScheduleRequestDto,
  ScheduleResponseDto,
  WeekDay,
} from '../types/psychologists';
import { PsychologistFeedback } from './PsychologistFeedback';
import { PsychologistField } from './PsychologistField';
import { createScheduleSchema } from '../../schedules/schemas/schedule.schema';

interface PsychologistScheduleFormProps {
  onCreated: () => void;
  psychologistId: string;
}

const weekDays: Array<{ value: WeekDay; label: string }> = [
  { value: 'Monday', label: 'Lunes' },
  { value: 'Tuesday', label: 'Martes' },
  { value: 'Wednesday', label: 'Miércoles' },
  { value: 'Thursday', label: 'Jueves' },
  { value: 'Friday', label: 'Viernes' },
  { value: 'Saturday', label: 'Sábado' },
  { value: 'Sunday', label: 'Domingo' },
];

export function PsychologistScheduleForm({
  onCreated,
  psychologistId,
}: PsychologistScheduleFormProps) {
  const [weekDay, setWeekDay] = useState<WeekDay>('Monday');
  const [startsAt, setStartsAt] = useState('09:00');
  const [endsAt, setEndsAt] = useState('17:00');
  const [validationError, setValidationError] = useState<string | null>(null);
  const { execute, error, isLoading } = usePsychologistMutation<
    ScheduleResponseDto,
    [string, ScheduleRequestDto]
  >(createPsychologistSchedule);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationResult = createScheduleSchema(
      'La hora final debe ser posterior a la hora inicial.',
    ).safeParse({ startsAt, endsAt });
    if (!validationResult.success) {
      setValidationError(
        validationResult.error.flatten().fieldErrors.endsAt?.[0] ??
        'Revisa el horario.',
      );
      return;
    }

    setValidationError(null);
    const result = await execute(psychologistId, {
      weekDay,
      startsAt: `${startsAt}:00`,
      endsAt: `${endsAt}:00`,
    });

    if (result) {
      onCreated();
    }
  }

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Gestión de horario
      </p>
      <h2 className="mt-2 font-editorial text-2xl tracking-tight">
        Agregar bloque semanal
      </h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        Los bloques no pueden traslaparse. Un psicólogo solo puede agregar
        horarios a su propio perfil.
      </p>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <PsychologistField htmlFor="psychologist-schedule-day" label="Día">
          <select
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-schedule-day"
            onChange={(event) => {
              const selected = weekDays.find(
                (day) => day.value === event.target.value,
              );
              if (selected) {
                setWeekDay(selected.value);
              }
            }}
            value={weekDay}
          >
            {weekDays.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </select>
        </PsychologistField>
        <div className="grid gap-5 sm:grid-cols-2">
          <PsychologistField
            htmlFor="psychologist-schedule-start"
            label="Hora de inicio"
          >
            <input
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="psychologist-schedule-start"
              onChange={(event) => setStartsAt(event.target.value)}
              required
              type="time"
              value={startsAt}
            />
          </PsychologistField>
          <PsychologistField
            htmlFor="psychologist-schedule-end"
            label="Hora de finalización"
          >
            <input
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="psychologist-schedule-end"
              onChange={(event) => setEndsAt(event.target.value)}
              required
              type="time"
              value={endsAt}
            />
          </PsychologistField>
        </div>
        {validationError && <PsychologistFeedback>{validationError}</PsychologistFeedback>}
        {error && <PsychologistFeedback>{error}</PsychologistFeedback>}
        <button
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Guardando…' : 'Agregar horario'}
        </button>
      </form>
    </section>
  );
}
