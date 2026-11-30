import type { ScheduleResponseDto } from '../types/psychologists';

interface PsychologistSchedulesProps {
  error: string | null;
  isLoading: boolean;
  schedules: ScheduleResponseDto[] | null;
  onEdit?: (schedule: ScheduleResponseDto) => void;
}

const weekDayLabels: Record<string, string> = {
  MONDAY: 'Lunes',
  TUESDAY: 'Martes',
  WEDNESDAY: 'Miércoles',
  THURSDAY: 'Jueves',
  FRIDAY: 'Viernes',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
};

function formatTime(value: string) {
  return value.slice(0, 5);
}

export function PsychologistSchedules({
  error,
  isLoading,
  schedules,
  onEdit,
}: PsychologistSchedulesProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-editorial text-2xl tracking-tight">Horarios semanales</h2>
        {schedules && (
          <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
            {schedules.length}
          </span>
        )}
      </div>
      {isLoading && (
        <p aria-live="polite" className="text-sm text-on-surface-variant">
          Cargando horarios…
        </p>
      )}
      {error && (
        <p
          className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container"
          role="alert"
        >
          {error}
        </p>
      )}
      {schedules && schedules.length === 0 && (
        <p className="rounded-xl bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          No hay bloques de horario registrados.
        </p>
      )}
      {schedules && schedules.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {schedules.map((schedule) => (
            <li
              className="rounded-xl bg-surface-container-lowest p-5 shadow-sm"
              key={schedule.scheduleId}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-on-surface">
                  {weekDayLabels[schedule.weekDay] ?? schedule.weekDay}
                </p>
                {onEdit && (
                  <button
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-surface-container px-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                    onClick={() => onEdit(schedule)}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      edit
                    </span>
                    Editar horario
                  </button>
                )}
              </div>
              <p className="mt-2 text-sm text-on-surface-variant">
                {formatTime(schedule.startsAt)}–{formatTime(schedule.endsAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
