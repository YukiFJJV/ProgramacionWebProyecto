import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  createAppointment,
  getCurrentPsychologistContext,
  getPatientRecordContext,
  getPsychologistContext,
} from '../api/appointmentsApi';
import { AppointmentFeedback, AppointmentSlotPicker } from '../components';
import { useAppointmentMutation } from '../hooks/useAppointmentMutation';
import type {
  AppointmentPatientRecordContextDto,
  AppointmentPsychologistContextDto,
  AppointmentSlotSelection,
} from '../types/appointments';
import { useAuth } from '../../../shared/auth/AuthContext';

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

interface BookingContext {
  psychologist: AppointmentPsychologistContextDto;
  patientRecord: AppointmentPatientRecordContextDto | null;
}

export function AppointmentBookingPage() {
  const { role } = useAuth();
  const [searchParams] = useSearchParams();
  const psychologistId = searchParams.get('psychologistId') ?? '';
  const patientId = searchParams.get('patientId') ?? '';
  const initialDate = searchParams.get('dateAt') ?? undefined;
  const validPsychologistId = guidPattern.test(psychologistId);
  const validPatientId = guidPattern.test(patientId);
  const [context, setContext] = useState<BookingContext | null>(null);
  const [contextError, setContextError] = useState<string | null>(null);
  const [isLoadingContext, setIsLoadingContext] = useState(true);
  const [selection, setSelection] = useState<AppointmentSlotSelection | null>(
    null,
  );
  const [createdAppointmentId, setCreatedAppointmentId] = useState<string | null>(
    null,
  );
  const {
    execute,
    error: bookingError,
    isLoading: isBooking,
    clearError: clearBookingError,
  } = useAppointmentMutation(createAppointment);

  useEffect(() => {
    const controller = new AbortController();
    setContext(null);
    setContextError(null);
    setSelection(null);
    setCreatedAppointmentId(null);
    clearBookingError();

    if (
      (role === 'PATIENT' && !validPsychologistId) ||
      (role === 'PSYCHOLOGIST' && !validPatientId)
    ) {
      setIsLoadingContext(false);
      return () => controller.abort();
    }

    setIsLoadingContext(true);
    const loadContext =
      role === 'PATIENT'
        ? getPsychologistContext(psychologistId, controller.signal).then(
            (psychologist) => ({ psychologist, patientRecord: null }),
          )
        : Promise.all([
            getCurrentPsychologistContext(controller.signal),
            getPatientRecordContext(patientId, controller.signal),
          ]).then(([psychologist, patientRecord]) => ({
            psychologist,
            patientRecord,
          }));

    loadContext
      .then((result) => {
        if (!controller.signal.aborted) {
          setContext(result);
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setContextError(
            requestError instanceof Error
              ? requestError.message
              : 'No se pudo preparar la cita.',
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingContext(false);
        }
      });

    return () => controller.abort();
  }, [
    role,
    psychologistId,
    patientId,
    initialDate,
    validPatientId,
    validPsychologistId,
    clearBookingError,
  ]);

  async function handleBooking() {
    if (!selection || !context || createdAppointmentId) {
      return;
    }

    const result = await execute({
      ...(role === 'PATIENT'
        ? { psychologistId: context.psychologist.psychologistId }
        : { patientId: context.patientRecord?.patient.patientId }),
      dateAt: selection.dateAt,
      startsAt: selection.startsAt,
      endsAt: selection.endsAt,
    });

    if (result) {
      setCreatedAppointmentId(result.appointmentId);
    }
  }

  const missingContextRoute =
    role === 'PATIENT'
      ? { to: '/psychologists', label: 'Consultar psicólogos' }
      : { to: '/patients', label: 'Consultar pacientes' };
  const canBook =
    role === 'PATIENT' ||
    context?.patientRecord?.riskScore === 3;

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[900px] space-y-7">
        <header className="space-y-3">
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/appointments"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            Volver a las citas
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Atención coordinada
          </p>
          <h1 className="font-editorial text-4xl tracking-tight">Programar cita</h1>
        </header>

        {!validPsychologistId && role === 'PATIENT' && (
          <AppointmentFeedback tone="info">
            Primero elige un psicólogo para consultar su disponibilidad.
            <Link className="ml-1 font-semibold text-primary underline" to={missingContextRoute.to}>
              {missingContextRoute.label}
            </Link>
          </AppointmentFeedback>
        )}
        {!validPatientId && role === 'PSYCHOLOGIST' && (
          <AppointmentFeedback tone="info">
            Selecciona un paciente desde su expediente para programar una
            atención prioritaria.
            <Link className="ml-1 font-semibold text-primary underline" to={missingContextRoute.to}>
              {missingContextRoute.label}
            </Link>
          </AppointmentFeedback>
        )}
        {isLoadingContext && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Verificando participantes…
          </p>
        )}
        {contextError && <AppointmentFeedback>{contextError}</AppointmentFeedback>}
        {context && (
          <section className="space-y-5 rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
            <div>
              <h2 className="font-editorial text-2xl tracking-tight">
                {role === 'PATIENT'
                  ? `${context.psychologist.user.firstName} ${context.psychologist.user.lastName}`
                  : `${context.patientRecord?.patient.user.firstName} ${context.patientRecord?.patient.user.lastName}`}
              </h2>
              <p className="mt-1 text-sm text-on-surface-variant">
                {role === 'PATIENT'
                  ? context.psychologist.specialty.specialtyName
                  : 'Paciente seleccionado desde su expediente clínico'}
              </p>
            </div>

            {role === 'PSYCHOLOGIST' &&
              context.patientRecord?.riskScore !== 3 && (
                <AppointmentFeedback>
                  La programación directa por psicólogo está habilitada
                  únicamente para pacientes con nivel de riesgo urgente (3).
                </AppointmentFeedback>
              )}
            {canBook && (
              <>
                <AppointmentSlotPicker
                  key={`${context.psychologist.psychologistId}-${initialDate ?? ''}`}
                  defaultDate={initialDate}
                  onSelectionChange={setSelection}
                  psychologistId={context.psychologist.psychologistId}
                />
                {bookingError && <AppointmentFeedback>{bookingError}</AppointmentFeedback>}
                {createdAppointmentId && (
                  <AppointmentFeedback tone="success">
                    La cita quedó programada. Referencia: {createdAppointmentId}
                  </AppointmentFeedback>
                )}
                <div className="flex flex-wrap gap-3">
                  <button
                    className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={!selection || isBooking || Boolean(createdAppointmentId)}
                    onClick={handleBooking}
                    type="button"
                  >
                    {isBooking ? 'Programando…' : 'Confirmar cita'}
                  </button>
                  <Link
                    className="rounded-lg bg-surface-container px-5 py-3 text-sm font-semibold text-primary"
                    to="/appointments"
                  >
                    Ver mi agenda
                  </Link>
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
