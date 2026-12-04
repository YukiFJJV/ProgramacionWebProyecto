import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { rescheduleAppointment } from '../api/appointmentsApi';
import {
  AppointmentFeedback,
  AppointmentFilters,
  AppointmentRescheduleForm,
  AppointmentsList,
} from '../components';
import type { AppointmentFiltersValue } from '../components';
import { useAppointmentMutation } from '../hooks/useAppointmentMutation';
import { useAppointments } from '../hooks/useAppointments';
import type { AppointmentQueryDto } from '../types/appointments';
import { useAuth } from '../../../shared/auth/AuthContext';
import { appointmentFiltersSchema } from '../schemas/appointment.schema';

export function AppointmentsPage() {
  const { role } = useAuth();
  const [filters, setFilters] = useState<AppointmentFiltersValue>({
    search: '',
    dateFrom: '',
    dateTo: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [rescheduleSuccess, setRescheduleSuccess] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    string | null
  >(null);
  const query = useMemo<AppointmentQueryDto>(
    () => ({
      search: appliedFilters.search,
      dateFrom: appliedFilters.dateFrom || undefined,
      dateTo: appliedFilters.dateTo || undefined,
      page,
      pageSize: 20,
      sortDirection: 'asc',
    }),
    [appliedFilters, page],
  );
  const appointments = useAppointments(query);
  const {
    execute: reschedule,
    error: rescheduleError,
    isLoading: isRescheduling,
    clearError: clearRescheduleError,
  } = useAppointmentMutation(rescheduleAppointment);

  function applyFilters() {
    const result = appointmentFiltersSchema.safeParse(filters);
    if (!result.success) {
      setFilterError(
        result.error.flatten().fieldErrors.dateTo?.[0] ??
        'Revisa el rango de fechas.',
      );
      return;
    }

    setFilterError(null);
    setAppliedFilters(filters);
    setPage(1);
    setSelectedAppointmentId(null);
    setRescheduleSuccess(false);
    clearRescheduleError();
  }

  async function handleReschedule(
    appointmentId: string,
    request: Parameters<typeof rescheduleAppointment>[1],
  ): Promise<boolean> {
    setRescheduleSuccess(false);
    const result = await reschedule(appointmentId, request);
    if (!result) {
      return false;
    }

    setSelectedAppointmentId(null);
    appointments.reload();
    setRescheduleSuccess(true);
    return true;
  }

  function toggleReschedule(appointmentId: string) {
    clearRescheduleError();
    setRescheduleSuccess(false);
    setSelectedAppointmentId((current) =>
      current === appointmentId ? null : appointmentId,
    );
  }

  const selectedAppointment = appointments.data?.items.find(
    (appointment) => appointment.appointmentId === selectedAppointmentId,
  );

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1100px] space-y-7">
        <header className="space-y-3">
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/session"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            Volver a mi espacio
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Agenda confidencial
          </p>
          <h1 className="font-editorial text-4xl tracking-tight">Citas</h1>
          <p className="max-w-2xl text-sm leading-6 text-on-surface-variant">
            Consulta la agenda y elige horarios disponibles. Los cambios se
            validan con el horario clínico y las citas existentes.
          </p>
        </header>

        {role === 'PATIENT' && (
          <Link
            className="flex items-center justify-between gap-4 rounded-2xl bg-primary p-5 text-on-primary shadow-sm transition-colors hover:bg-primary-container"
            to="/psychologists"
          >
            <span>
              <span className="block font-semibold">Reservar una cita</span>
              <span className="mt-1 block text-sm text-on-primary/80">
                Elige un psicólogo y consulta sus horarios disponibles.
              </span>
            </span>
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        )}
        {role === 'PSYCHOLOGIST' && (
          <Link
            className="flex items-center justify-between gap-4 rounded-2xl bg-primary p-5 text-on-primary shadow-sm transition-colors hover:bg-primary-container"
            to="/patients"
          >
            <span>
              <span className="block font-semibold">Programar atención urgente</span>
              <span className="mt-1 block text-sm text-on-primary/80">
                La programación directa por el psicólogo está limitada a
                pacientes con riesgo urgente.
              </span>
            </span>
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        )}

        <AppointmentFilters
          error={filterError}
          onChange={setFilters}
          onSubmit={applyFilters}
          value={filters}
        />
        {appointments.isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando citas…
          </p>
        )}
        {appointments.error && (
          <AppointmentFeedback>{appointments.error}</AppointmentFeedback>
        )}
        {rescheduleSuccess && (
          <p
            className="rounded-xl bg-primary-fixed/40 px-4 py-3 text-sm text-on-surface"
            role="status"
          >
            La cita se reagendó correctamente.
          </p>
        )}
        {appointments.data && (
          <AppointmentsList
            onPageChange={(nextPage) => setPage(nextPage)}
            onAppointmentUpdated={appointments.reload}
            onReschedule={toggleReschedule}
            page={appointments.data}
            selectedAppointmentId={selectedAppointmentId}
          />
        )}
        {selectedAppointment && (
          <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
            <AppointmentRescheduleForm
              key={selectedAppointment.appointmentId}
              appointment={selectedAppointment}
              error={rescheduleError}
              isLoading={isRescheduling}
              onCancel={() => setSelectedAppointmentId(null)}
              onSubmit={handleReschedule}
            />
          </section>
        )}
      </div>
    </main>
  );
}
