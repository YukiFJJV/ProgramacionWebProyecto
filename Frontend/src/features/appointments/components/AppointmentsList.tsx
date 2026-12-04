import { useAuth } from '../../../shared/auth/AuthContext';
import type { AppointmentResponseDto, PageResponseDto } from '../types/appointments';
import { AppointmentStatusAction } from './AppointmentStatusAction';

interface AppointmentsListProps {
  page: PageResponseDto<AppointmentResponseDto>;
  selectedAppointmentId: string | null;
  selectedDetailAppointmentId: string | null;
  onViewDetails: (appointmentId: string) => void;
  onReschedule: (appointmentId: string) => void;
  onPageChange: (page: number) => void;
  onAppointmentUpdated: () => void;
}

function formatDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-HN', {
    dateStyle: 'long',
  });
}

function formatTime(value: string): string {
  return value.slice(0, 5);
}

export function AppointmentsList({
  page,
  selectedAppointmentId,
  selectedDetailAppointmentId,
  onViewDetails,
  onReschedule,
  onPageChange,
  onAppointmentUpdated,
}: AppointmentsListProps) {
  const { role } = useAuth();

  if (page.items.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className="material-symbols-outlined text-[32px] text-primary"
          aria-hidden="true"
        >
          event_busy
        </span>
        <p className="mt-3 font-semibold text-on-surface">No hay citas para mostrar.</p>
        <p className="mt-1 text-sm text-on-surface-variant">
          Prueba con otros filtros o consulta la disponibilidad de un psicólogo.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <ul className="grid gap-4">
        {page.items.map((appointment) => (
          <li
            className="rounded-xl bg-surface-container-lowest p-5 shadow-sm sm:p-6"
            key={appointment.appointmentId}
          >
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      {formatDate(appointment.dateAt)}
                    </p>
                    <h2 className="mt-2 font-editorial text-2xl tracking-tight text-on-surface">
                      {formatTime(appointment.startsAt)}–{formatTime(appointment.endsAt)}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-on-surface-variant">
                      {appointment.status === 'Pending' && 'Pendiente'}
                      {appointment.status === 'Confirmed' && 'Confirmada'}
                      {appointment.status === 'Cancelled' && 'Cancelada'}
                      {appointment.status === 'Completed' && 'Completada'}
                    </p>
                  </div>
                  {(role === 'PATIENT' || role === 'PSYCHOLOGIST') && (
                    <AppointmentStatusAction
                      appointment={appointment}
                      onUpdated={onAppointmentUpdated}
                    />
                  )}
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-outline">
                      Paciente
                    </dt>
                    <dd className="mt-1 text-on-surface">
                      {appointment.patientName ?? 'Sin paciente asignado'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-outline">
                      Psicólogo
                    </dt>
                    <dd className="mt-1 text-on-surface">
                      {appointment.psychologistName ?? 'Psicólogo asignado'}
                    </dd>
                  </div>
                </dl>
                {role === 'SUPER_ADMIN' && (
                  <p className="mt-4 break-all text-xs text-outline">
                    Referencia: {appointment.appointmentId}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:items-end">
                <button
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                  aria-expanded={selectedDetailAppointmentId === appointment.appointmentId}
                  onClick={() => onViewDetails(appointment.appointmentId)}
                  type="button"
                >
                  {selectedDetailAppointmentId === appointment.appointmentId
                    ? 'Cerrar detalle'
                    : 'Ver detalle'}
                </button>
                {(role === 'PATIENT' ||
                  role === 'PSYCHOLOGIST' ||
                  role === 'ADMIN' ||
                  role === 'SUPER_ADMIN') &&
                  (appointment.status === 'Pending' ||
                    appointment.status === 'Confirmed') && (
                    <button
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                      aria-expanded={selectedAppointmentId === appointment.appointmentId}
                      onClick={() => onReschedule(appointment.appointmentId)}
                      type="button"
                    >
                      {selectedAppointmentId === appointment.appointmentId
                        ? 'Cerrar opciones'
                        : 'Reagendar'}
                    </button>
                  )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between rounded-xl bg-surface-container-lowest px-5 py-4 shadow-sm">
        <p className="text-sm text-on-surface-variant">
          Página {page.page} de {Math.max(page.totalPages, 1)} · {page.totalItems} citas
        </p>
        <div className="flex gap-2">
          <button
            className="rounded-lg bg-surface-container px-3 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!page.hasPrevious}
            onClick={() => onPageChange(page.page - 1)}
            type="button"
          >
            Anterior
          </button>
          <button
            className="rounded-lg bg-surface-container px-3 py-2 text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!page.hasNext}
            onClick={() => onPageChange(page.page + 1)}
            type="button"
          >
            Siguiente
          </button>
        </div>
      </div>
    </section>
  );
}
