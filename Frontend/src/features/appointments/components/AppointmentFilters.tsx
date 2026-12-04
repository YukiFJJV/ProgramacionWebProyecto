import type { FormEvent } from 'react';

export interface AppointmentFiltersValue {
  search: string;
  dateFrom: string;
  dateTo: string;
  timeFrom: string;
  timeTo: string;
}

interface AppointmentFiltersProps {
  value: AppointmentFiltersValue;
  error: string | null;
  onChange: (value: AppointmentFiltersValue) => void;
  onClear: () => void;
  onSubmit: () => void;
}

export function AppointmentFilters({
  value,
  error,
  onChange,
  onClear,
  onSubmit,
}: AppointmentFiltersProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form
      className="space-y-4 rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:p-6"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto] xl:items-end">
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="appointment-search">
          Nombre del paciente
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="appointment-search"
            onChange={(event) => onChange({ ...value, search: event.target.value })}
            placeholder="Buscar por nombre"
            value={value.search}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="appointment-from">
          Desde
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="appointment-from"
            onChange={(event) => onChange({ ...value, dateFrom: event.target.value })}
            type="date"
            value={value.dateFrom}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="appointment-to">
          Hasta
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="appointment-to"
            min={value.dateFrom || undefined}
            onChange={(event) => onChange({ ...value, dateTo: event.target.value })}
            type="date"
            value={value.dateTo}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="appointment-time-from">
          Hora desde
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="appointment-time-from"
            onChange={(event) => onChange({ ...value, timeFrom: event.target.value })}
            type="time"
            value={value.timeFrom}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="appointment-time-to">
          Hora hasta
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="appointment-time-to"
            onChange={(event) => onChange({ ...value, timeTo: event.target.value })}
            type="time"
            value={value.timeTo}
          />
        </label>
        <div className="flex gap-2">
          <button
            className="flex-1 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
            type="submit"
          >
            Filtrar
          </button>
          <button
            className="rounded-lg bg-surface-container px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            onClick={onClear}
            type="button"
          >
            Limpiar
          </button>
        </div>
      </div>
      {error && (
        <p className="text-sm text-on-error-container" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
