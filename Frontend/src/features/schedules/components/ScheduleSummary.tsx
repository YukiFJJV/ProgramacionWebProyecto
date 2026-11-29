import { useAuth } from '../../../shared/auth/AuthContext';
import type { ScheduleResponseDto } from '../types/schedules';

interface ScheduleSummaryProps {
  schedule: ScheduleResponseDto;
}

const dayLabels: Record<string, string> = {
  MONDAY: 'Lunes',
  TUESDAY: 'Martes',
  WEDNESDAY: 'Miércoles',
  THURSDAY: 'Jueves',
  FRIDAY: 'Viernes',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
};

export function ScheduleSummary({ schedule }: ScheduleSummaryProps) {
  const { role } = useAuth();

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
          verified_user
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Actualización completada
          </p>
          <h2 className="mt-1 font-editorial text-2xl tracking-tight">
            Bloque de horario
          </h2>
        </div>
      </div>
      <dl className="mt-6 grid gap-4 rounded-xl bg-surface-container-low p-5 sm:grid-cols-2">
        {role === 'SUPER_ADMIN' && (
          <>
            <div>
              <dt className="text-xs font-semibold uppercase text-on-surface-variant">ID del horario</dt>
              <dd className="mt-1 break-all text-sm text-on-surface">{schedule.scheduleId}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-on-surface-variant">ID del psicólogo</dt>
              <dd className="mt-1 break-all text-sm text-on-surface">{schedule.psychologistId}</dd>
            </div>
          </>
        )}
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Día</dt>
          <dd className="mt-1 text-sm text-on-surface">
            {dayLabels[schedule.weekDay.toUpperCase()] ?? schedule.weekDay}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Horario</dt>
          <dd className="mt-1 text-sm tabular-nums text-on-surface">
            {schedule.startsAt} – {schedule.endsAt}
          </dd>
        </div>
      </dl>
    </section>
  );
}
