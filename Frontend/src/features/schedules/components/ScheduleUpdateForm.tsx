import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  ScheduleRequestDto,
  ScheduleResponseDto,
  ScheduleWeekDay,
} from '../types/schedules';
import { ScheduleFeedback } from './ScheduleFeedback';
import { ScheduleField } from './ScheduleField';
import { ScheduleSummary } from './ScheduleSummary';
import { scheduleUpdateSchema } from '../schemas/schedule.schema';

interface ScheduleUpdateFormProps {
  error: string | null;
  isLoading: boolean;
  initialScheduleId?: string;
  initialWeekDay?: string;
  initialStartsAt?: string;
  initialEndsAt?: string;
  onSubmit: (
    scheduleId: string,
    request: ScheduleRequestDto,
  ) => Promise<ScheduleResponseDto | null>;
}

const guidPattern = '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}';

const weekdays: { value: ScheduleWeekDay; label: string }[] = [
  { value: 'Monday', label: 'Lunes' },
  { value: 'Tuesday', label: 'Martes' },
  { value: 'Wednesday', label: 'Miércoles' },
  { value: 'Thursday', label: 'Jueves' },
  { value: 'Friday', label: 'Viernes' },
  { value: 'Saturday', label: 'Sábado' },
  { value: 'Sunday', label: 'Domingo' },
];

function isScheduleWeekDay(value: string): value is ScheduleWeekDay {
  return weekdays.some((weekday) => weekday.value === value);
}

export function ScheduleUpdateForm({
  error,
  isLoading,
  initialScheduleId = '',
  initialWeekDay = '',
  initialStartsAt = '',
  initialEndsAt = '',
  onSubmit,
}: ScheduleUpdateFormProps) {
  const normalizedInitialWeekDay = weekdays.find(
    (weekday) => weekday.value === initialWeekDay,
  )?.value;
  const [scheduleId, setScheduleId] = useState(initialScheduleId);
  const [weekDay, setWeekDay] = useState<ScheduleWeekDay>(
    normalizedInitialWeekDay ?? 'Monday',
  );
  const [startsAt, setStartsAt] = useState(initialStartsAt.slice(0, 5) || '09:00');
  const [endsAt, setEndsAt] = useState(initialEndsAt.slice(0, 5) || '10:00');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [updatedSchedule, setUpdatedSchedule] =
    useState<ScheduleResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setUpdatedSchedule(null);

    const result = scheduleUpdateSchema.safeParse({
      scheduleId,
      weekDay,
      startsAt,
      endsAt,
    });
    if (!result.success) {
      setValidationError(
        result.error.flatten().fieldErrors.scheduleId?.[0] ??
        result.error.flatten().fieldErrors.endsAt?.[0] ??
        'Revisa el horario.',
      );
      return;
    }

    const request: ScheduleRequestDto = { weekDay, startsAt, endsAt };
    setUpdatedSchedule(await onSubmit(scheduleId.trim(), request));
  }

  if (updatedSchedule) {
    return (
      <div className="space-y-5">
        <ScheduleFeedback tone="success">
          El bloque se actualizó. Si necesitas otro cambio, ingresa su ID y los nuevos valores.
        </ScheduleFeedback>
        <ScheduleSummary schedule={updatedSchedule} />
        <button
          className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
          onClick={() => setUpdatedSchedule(null)}
          type="button"
        >
          Actualizar otro bloque
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <ScheduleField
        id="scheduleId"
        label="ID del bloque de horario"
        onChange={setScheduleId}
        value={scheduleId}
        helperText="SchedulesController no ofrece un listado; ingresa el UUID de un horario existente de tu empresa."
        inputProps={{
          pattern: guidPattern,
          placeholder: 'UUID del horario',
          required: true,
          title: 'Ingresa un UUID válido de horario.',
        }}
      />
      <label className="block text-sm font-semibold text-on-surface" htmlFor="weekDay">
        Día de la semana
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
          id="weekDay"
          onChange={(event) => {
            if (isScheduleWeekDay(event.target.value)) {
              setWeekDay(event.target.value);
            }
          }}
          value={weekDay}
        >
          {weekdays.map((weekday) => (
            <option key={weekday.value} value={weekday.value}>
              {weekday.label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <ScheduleField
          id="startsAt"
          label="Hora de inicio"
          onChange={setStartsAt}
          value={startsAt}
          inputProps={{ required: true, type: 'time' }}
        />
        <ScheduleField
          id="endsAt"
          label="Hora de finalización"
          onChange={setEndsAt}
          value={endsAt}
          inputProps={{ required: true, type: 'time' }}
        />
      </div>
      {validationError && (
        <ScheduleFeedback tone="error">{validationError}</ScheduleFeedback>
      )}
      {error && <ScheduleFeedback tone="error">{error}</ScheduleFeedback>}
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Actualizando…' : 'Actualizar horario'}
      </button>
    </form>
  );
}
