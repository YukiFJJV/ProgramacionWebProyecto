import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { AuthRole } from '../../auth/types/auth';
import { useAppointments } from '../hooks/useAppointments';
import type { AppointmentQueryDto } from '../types/appointments';
import { AppointmentStatusAction } from './AppointmentStatusAction';

type AppointmentViewerRole = Extract<
  AuthRole,
  'ADMIN' | 'SUPER_ADMIN' | 'PATIENT' | 'PSYCHOLOGIST'
>;

interface UpcomingAppointmentsPanelProps {
  role: AppointmentViewerRole;
  psychologistId?: string;
  title?: string;
}

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isUpcoming(dateAt: string, startsAt: string) {
  const [year, month, day] = dateAt.split('-').map(Number);
  const [hours, minutes, seconds = 0] = startsAt.split(':').map(Number);
  const startsAtLocal = new Date(year, month - 1, day, hours, minutes, seconds);
  return startsAtLocal.getTime() >= Date.now();
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-HN', {
    dateStyle: 'medium',
  });
}

export function UpcomingAppointmentsPanel({
  role,
  psychologistId,
  title = 'Próximas citas',
}: UpcomingAppointmentsPanelProps) {
  const dateFrom = getLocalDate();
  const query = useMemo<AppointmentQueryDto>(
    () => ({
      dateFrom,
      page: 1,
      pageSize: 5,
      sortDirection: 'asc',
      ...(psychologistId && { psychologistId }),
    }),
    [dateFrom, psychologistId],
  );
  const { data, error, isLoading, reload } = useAppointments(query);
  const appointments = (data?.items ?? []).filter((appointment) =>
    isUpcoming(appointment.dateAt, appointment.startsAt),
  );

  return (
    <section
      aria-labelledby="upcoming-appointments-title"
      className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Agenda
          </p>
          <h2
            className="mt-2 font-editorial text-2xl tracking-tight text-on-surface"
            id="upcoming-appointments-title"
          >
            {title}
          </h2>
        </div>
        <Link
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          to="/appointments"
        >
          Ver agenda
        </Link>
      </div>

      {isLoading && (
        <p aria-live="polite" className="mt-5 text-sm text-on-surface-variant">
          Cargando citas…
        </p>
      )}
      {error && (
        <p className="mt-5 rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container" role="alert">
          {error}
        </p>
      )}
      {!isLoading && !error && appointments.length === 0 && (
        <p className="mt-5 rounded-xl bg-surface-container-low p-5 text-sm text-on-surface-variant">
          No hay citas próximas para mostrar.
        </p>
      )}
      {appointments.length > 0 && (
        <ul className="mt-5 divide-y divide-outline-variant/50">
          {appointments.map((appointment) => {
            const participant =
              role === 'PATIENT'
                ? appointment.psychologistName
                : role === 'PSYCHOLOGIST'
                  ? appointment.patientName
                  : null;

            return (
              <li
                className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
                key={appointment.appointmentId}
              >
                <div className="min-w-0">
                  <p className="font-semibold text-on-surface">
                    {participant ??
                      `${appointment.patientName ?? 'Paciente'} · ${appointment.psychologistName ?? 'Psicólogo'}`}
                  </p>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    {formatDate(appointment.dateAt)} ·{' '}
                    {appointment.startsAt.slice(0, 5)}–{appointment.endsAt.slice(0, 5)}
                  </p>
                </div>
                {(role === 'PATIENT' || role === 'PSYCHOLOGIST') && (
                  <div className="w-[min(42%,180px)] shrink-0">
                    <AppointmentStatusAction
                      appointment={appointment}
                      className="w-full"
                      onUpdated={reload}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
