import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { getPsychologistAvailability } from '../api/psychologistsApi';
import { useAuth } from '../../../shared/auth/AuthContext';
import { usePsychologistMutation } from '../hooks/usePsychologistMutation';
import { dateOffsetInTimeZone } from '../utils/psychologistCalendarDate.mjs';
import type {
  AvailabilityQueryDto,
  AvailabilityResponseDto,
} from '../types/psychologists';
import { PsychologistFeedback } from './PsychologistFeedback';
import { PsychologistField } from './PsychologistField';

interface PsychologistAvailabilityProps {
  psychologistId: string;
}

const defaultAvailabilityTimezone = 'America/Tegucigalpa';

function formatDateTime(value: string, timezone: string) {
  return new Intl.DateTimeFormat('es-HN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  }).format(new Date(value));
}

export function PsychologistAvailability({
  psychologistId,
}: PsychologistAvailabilityProps) {
  const { role } = useAuth();
  const [timezone, setTimezone] = useState(defaultAvailabilityTimezone);
  const [dateFrom, setDateFrom] = useState(() =>
    dateOffsetInTimeZone(new Date(), defaultAvailabilityTimezone, 0) ?? '',
  );
  const [dateTo, setDateTo] = useState(() =>
    dateOffsetInTimeZone(new Date(), defaultAvailabilityTimezone, 7) ?? '',
  );
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [availability, setAvailability] =
    useState<AvailabilityResponseDto[] | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const { execute, error, isLoading } = usePsychologistMutation<
    AvailabilityResponseDto[],
    [string, AvailabilityQueryDto]
  >(getPsychologistAvailability);
  const today = dateOffsetInTimeZone(new Date(), timezone, 0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const from = Date.parse(`${dateFrom}T00:00:00Z`);
    const to = Date.parse(`${dateTo}T00:00:00Z`);
    const duration = Number(durationMinutes);

    if (
      !Number.isFinite(from) ||
      !Number.isFinite(to) ||
      to < from ||
      (to - from) / (24 * 60 * 60 * 1000) > 31
    ) {
      setValidationError('El rango de fechas debe ser válido y no superar 31 días.');
      return;
    }

    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      setValidationError('La duración debe estar entre 1 y 1440 minutos.');
      return;
    }

    try {
      new Intl.DateTimeFormat('es-HN', { timeZone: timezone });
    } catch {
      setValidationError('Ingresa una zona horaria válida.');
      return;
    }

    const localToday = dateOffsetInTimeZone(new Date(), timezone);
    if (!localToday) {
      setValidationError('No se pudo determinar la fecha local.');
      return;
    }

    if (dateFrom < localToday) {
      setValidationError('La fecha inicial no puede ser anterior a hoy.');
      return;
    }

    setValidationError(null);
    setAvailability(null);
    const result = await execute(psychologistId, {
      dateFrom,
      dateTo,
      durationMinutes: duration,
      timezone,
    });

    if (result) {
      setAvailability(result);
    }
  }

  return (
    <section className="space-y-5 rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Agenda
        </p>
        <h2 className="mt-2 font-editorial text-2xl tracking-tight">
          Consultar disponibilidad
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          El rango de fechas no puede superar 31 días; la zona horaria inicial
          sigue el valor predeterminado del backend.
        </p>
        {role === 'PATIENT' && (
          <Link
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
            to={`/appointments/new?psychologistId=${encodeURIComponent(psychologistId)}`}
          >
            Reservar con este psicólogo
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              event_available
            </span>
          </Link>
        )}
      </div>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <PsychologistField htmlFor="availability-date-from" label="Desde">
            <input
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="availability-date-from"
              min={today ?? undefined}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setAvailability(null);
              }}
              required
              type="date"
              value={dateFrom}
            />
          </PsychologistField>
          <PsychologistField htmlFor="availability-date-to" label="Hasta">
            <input
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="availability-date-to"
              min={dateFrom}
              onChange={(event) => {
                setDateTo(event.target.value);
                setAvailability(null);
              }}
              required
              type="date"
              value={dateTo}
            />
          </PsychologistField>
          <PsychologistField
            htmlFor="availability-duration"
            label="Duración del espacio (minutos)"
          >
            <input
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="availability-duration"
              max={1440}
              min={1}
              onChange={(event) => {
                setDurationMinutes(event.target.value);
                setAvailability(null);
              }}
              required
              step={1}
              type="number"
              value={durationMinutes}
            />
          </PsychologistField>
          <PsychologistField htmlFor="availability-timezone" label="Zona horaria">
            <input
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="availability-timezone"
              onChange={(event) => {
                setTimezone(event.target.value);
                setAvailability(null);
              }}
              required
              value={timezone}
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
          {isLoading ? 'Consultando…' : 'Consultar disponibilidad'}
        </button>
      </form>
      {availability && (
        <div className="space-y-4" aria-live="polite">
          <h3 className="font-semibold text-on-surface">Espacios disponibles</h3>
          {availability.every((day) => day.slots.length === 0) ? (
            <p className="rounded-xl bg-surface-container-low p-5 text-sm text-on-surface-variant">
              No hay espacios disponibles en el rango seleccionado.
            </p>
          ) : (
            <ul className="space-y-3">
              {availability.map((day) => (
                <li
                  className="rounded-xl bg-surface-container-low p-5"
                  key={day.date}
                >
                  <p className="font-semibold text-on-surface">{day.date}</p>
                  {day.slots.length === 0 ? (
                    <p className="mt-2 text-sm text-on-surface-variant">
                      Sin espacios disponibles
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {day.slots.map((slot) => (
                        <li
                          className="flex flex-col gap-1 text-sm text-on-surface-variant sm:flex-row sm:gap-2"
                          key={`${slot.startsAt}-${slot.endsAt}`}
                        >
                          <span>{formatDateTime(slot.startsAt, timezone)}</span>
                          <span aria-hidden="true">–</span>
                          <span>{formatDateTime(slot.endsAt, timezone)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
