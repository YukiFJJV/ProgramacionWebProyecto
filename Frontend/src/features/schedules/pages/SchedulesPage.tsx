import { Link } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';
import { updateSchedule } from '../api/schedulesApi';
import { ScheduleUpdateForm } from '../components';
import { useScheduleMutation } from '../hooks/useScheduleMutation';

export function SchedulesPage() {
  const { execute, error, isLoading } = useScheduleMutation(updateSchedule);
  const [searchParams] = useSearchParams();
  const initialScheduleId = searchParams.get('scheduleId') ?? '';
  const initialWeekDay = searchParams.get('weekDay') ?? '';
  const initialStartsAt = searchParams.get('startsAt') ?? '';
  const initialEndsAt = searchParams.get('endsAt') ?? '';

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background">
      <div className="mx-auto max-w-[720px]">
        <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/session">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a mi sesión
        </Link>
        <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Administración clínica
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Actualizar horario
          </h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-on-surface-variant">
            Modifica un bloque de horario existente en tu empresa. La actualización se rechazará si se traslapa con otro bloque del psicólogo.
          </p>
          <ScheduleUpdateForm
            error={error}
            initialEndsAt={initialEndsAt}
            initialScheduleId={initialScheduleId}
            initialStartsAt={initialStartsAt}
            initialWeekDay={initialWeekDay}
            isLoading={isLoading}
            onSubmit={execute}
          />
        </section>
      </div>
    </main>
  );
}
