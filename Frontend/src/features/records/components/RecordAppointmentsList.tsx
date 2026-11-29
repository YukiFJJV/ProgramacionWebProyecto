import { useAuth } from '../../../shared/auth/AuthContext';
import type { AppointmentResponseDto } from '../types/records';

interface RecordAppointmentsListProps {
  appointments: AppointmentResponseDto[];
}

export function RecordAppointmentsList({
  appointments,
}: RecordAppointmentsListProps) {
  const { role } = useAuth();

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-editorial text-2xl tracking-tight">Citas</h2>
        <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
          {appointments.length}
        </span>
      </div>
      {appointments.length === 0 ? (
        <p className="rounded-xl bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          No hay citas asociadas a este expediente.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {appointments.map((appointment) => (
            <li
              className="rounded-xl bg-surface-container-lowest p-5 shadow-sm"
              key={appointment.appointmentId}
            >
              <p className="font-semibold text-on-surface">
                {appointment.dateAt} · {appointment.startsAt}–{appointment.endsAt}
              </p>
              <p className="mt-2 text-sm text-on-surface-variant">
                {appointment.psychologistName ?? 'Psicólogo asignado'}
              </p>
              {role === 'SUPER_ADMIN' && (
                <p className="mt-2 break-all text-xs text-outline">
                  {appointment.appointmentId}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
