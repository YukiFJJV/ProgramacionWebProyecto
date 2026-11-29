import { useState, type FormEvent } from 'react';
import { getPsychologistAvailability } from '../api/appointmentsApi';
import type {
  AppointmentAvailabilitySlotDto,
  AppointmentSlotSelection,
} from '../types/appointments';
import { AppointmentFeedback } from './AppointmentFeedback';

interface AppointmentSlotPickerProps {
  psychologistId: string;
  defaultDate?: string;
  defaultDurationMinutes?: number;
  onSelectionChange: (selection: AppointmentSlotSelection | null) => void;
}

const timezone = 'America/Tegucigalpa';

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function today(): string {
  return localDateString(new Date());
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat('es-HN', {
    timeStyle: 'short',
    timeZone: timezone,
  }).format(new Date(value));
}

function toTimeOnly(value: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZone: timezone,
  }).formatToParts(new Date(value));
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${values.hour}:${values.minute}:${values.second}`;
}

function getDefaultDate(date?: string): string {
  return date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today()
    ? date
    : today();
}

export function AppointmentSlotPicker({
  psychologistId,
  defaultDate,
  defaultDurationMinutes = 60,
  onSelectionChange,
}: AppointmentSlotPickerProps) {
  const [dateAt, setDateAt] = useState(() => getDefaultDate(defaultDate));
  const [durationMinutes, setDurationMinutes] = useState(
    String(defaultDurationMinutes),
  );
  const [slots, setSlots] = useState<AppointmentAvailabilitySlotDto[]>([]);
  const [selectedSlot, setSelectedSlot] =
    useState<AppointmentSlotSelection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function clearSelection() {
    setSlots([]);
    setSelectedSlot(null);
    setHasSearched(false);
    onSelectionChange(null);
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearSelection();
    setError(null);
    const duration = Number(durationMinutes);

    if (dateAt < today()) {
      setError('La fecha de la cita no puede ser anterior a hoy.');
      return;
    }

    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      setError('La duración debe estar entre 1 y 1440 minutos.');
      return;
    }

    setIsLoading(true);
    try {
      const availability = await getPsychologistAvailability(psychologistId, {
        dateFrom: dateAt,
        dateTo: dateAt,
        durationMinutes: duration,
        timezone,
      });
      const day = availability.find((item) => item.date === dateAt);
      setSlots(day?.slots ?? []);
      setHasSearched(true);
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo consultar la disponibilidad.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  function selectSlot(slot: AppointmentAvailabilitySlotDto) {
    const selection = {
      dateAt,
      startsAt: toTimeOnly(slot.startsAt),
      endsAt: toTimeOnly(slot.endsAt),
    };
    setSelectedSlot(selection);
    onSelectionChange(selection);
  }

  return (
    <section className="space-y-5 rounded-xl bg-surface-container-low p-5">
      <div>
        <h3 className="font-semibold text-on-surface">Horario disponible</h3>
        <p className="mt-1 text-sm leading-6 text-on-surface-variant">
          Solo se muestran espacios compatibles con el horario del psicólogo y
          sus citas existentes. Zona horaria: Honduras.
        </p>
      </div>
      <form className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={handleSearch}>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="appointment-date">
          Fecha
          <input
            className="rounded-lg bg-surface-container-lowest px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="appointment-date"
            disabled={isLoading}
            min={today()}
            onChange={(event) => {
              setDateAt(event.target.value);
              clearSelection();
            }}
            required
            type="date"
            value={dateAt}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="appointment-duration">
          Duración (minutos)
          <input
            className="rounded-lg bg-surface-container-lowest px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="appointment-duration"
            disabled={isLoading}
            max={1440}
            min={1}
            onChange={(event) => {
              setDurationMinutes(event.target.value);
              clearSelection();
            }}
            required
            step={1}
            type="number"
            value={durationMinutes}
          />
        </label>
        <button
          className="self-end rounded-lg bg-surface-container px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-wait disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Buscando…' : 'Consultar'}
        </button>
      </form>
      {error && <AppointmentFeedback>{error}</AppointmentFeedback>}
      {slots.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-on-surface">
            Selecciona un horario
          </legend>
          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => {
              const isSelected =
                selectedSlot?.startsAt === toTimeOnly(slot.startsAt) &&
                selectedSlot?.endsAt === toTimeOnly(slot.endsAt);
              return (
                <button
                  aria-pressed={isSelected}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-primary hover:bg-surface-container-high'
                  }`}
                  key={`${slot.startsAt}-${slot.endsAt}`}
                  onClick={() => selectSlot(slot)}
                  type="button"
                >
                  {formatTime(slot.startsAt)}–{formatTime(slot.endsAt)}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      {!isLoading && hasSearched && slots.length === 0 && !error && (
        <p className="text-sm text-on-surface-variant">
          No hay horarios disponibles para esta fecha y duración.
        </p>
      )}
    </section>
  );
}
