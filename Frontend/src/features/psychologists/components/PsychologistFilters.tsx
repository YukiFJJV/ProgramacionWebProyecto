import { useState, type FormEvent } from 'react';
import type {
  PsychologistQueryDto,
  PsychologistSortBy,
} from '../types/psychologists';
import { useSpecialties } from '../../specialties/hooks/useSpecialties';
import { PsychologistFeedback } from './PsychologistFeedback';
import { PsychologistField } from './PsychologistField';

interface PsychologistFiltersProps {
  initialQuery?: Partial<PsychologistQueryDto>;
  onApply: (query: PsychologistQueryDto) => void;
}

const sortOptions: PsychologistSortBy[] = [
  'firstName',
  'lastName',
  'licenseNumber',
  'specialtyName',
];

export function PsychologistFilters({
  initialQuery,
  onApply,
}: PsychologistFiltersProps) {
  const [search, setSearch] = useState('');
  const [specialtyId, setSpecialtyId] = useState(
    initialQuery?.specialtyId ?? '',
  );
  const [availableOn, setAvailableOn] = useState('');
  const [pageSize, setPageSize] = useState('20');
  const [sortBy, setSortBy] = useState<PsychologistSortBy>('firstName');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const specialties = useSpecialties();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({
      search: search.trim() || undefined,
      specialtyId: specialtyId.trim() || undefined,
      availableOn: availableOn || undefined,
      page: 1,
      pageSize: Number(pageSize),
      sortBy,
      sortDirection,
    });
  }

  return (
    <form
      className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8"
      onSubmit={handleSubmit}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Directorio
        </p>
        <h2 className="mt-2 font-editorial text-2xl tracking-tight">
          Buscar psicólogos
        </h2>
        <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
          Filtra por nombre, especialidad o fecha de disponibilidad.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <PsychologistField htmlFor="psychologist-search" label="Nombre">
          <input
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-search"
            maxLength={200}
            onChange={(event) => setSearch(event.target.value)}
            value={search}
          />
        </PsychologistField>
        <PsychologistField
          htmlFor="psychologist-specialty-filter"
          label="Especialidad"
        >
          <select
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
            id="psychologist-specialty-filter"
            disabled={specialties.isLoading || !specialties.data}
            onChange={(event) => setSpecialtyId(event.target.value)}
            value={specialtyId}
          >
            <option value="">Todas las especialidades</option>
            {specialties.data?.map((specialty) => (
              <option key={specialty.specialtyId} value={specialty.specialtyId}>
                {specialty.specialtyName}
              </option>
            ))}
          </select>
        </PsychologistField>
        <PsychologistField
          htmlFor="psychologist-available-on"
          label="Disponible en la fecha"
        >
          <input
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-available-on"
            min={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setAvailableOn(event.target.value)}
            type="date"
            value={availableOn}
          />
        </PsychologistField>
        <PsychologistField htmlFor="psychologist-page-size" label="Resultados por página">
          <select
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-page-size"
            onChange={(event) => setPageSize(event.target.value)}
            value={pageSize}
          >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </PsychologistField>
        <PsychologistField htmlFor="psychologist-sort-by" label="Ordenar por">
          <select
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-sort-by"
            onChange={(event) => {
              const selected = sortOptions.find(
                (option) => option === event.target.value,
              );
              if (selected) {
                setSortBy(selected);
              }
            }}
            value={sortBy}
          >
            <option value="firstName">Nombre</option>
            <option value="lastName">Apellido</option>
            <option value="licenseNumber">Número de licencia</option>
            <option value="specialtyName">Especialidad</option>
          </select>
        </PsychologistField>
        <PsychologistField
          htmlFor="psychologist-sort-direction"
          label="Dirección"
        >
          <select
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-sort-direction"
            onChange={(event) =>
              setSortDirection(
                event.target.value === 'desc' ? 'desc' : 'asc',
              )
            }
            value={sortDirection}
          >
            <option value="asc">Ascendente</option>
            <option value="desc">Descendente</option>
          </select>
        </PsychologistField>
      </div>
      {specialties.error && (
        <div className="mt-4">
          <PsychologistFeedback>{specialties.error}</PsychologistFeedback>
        </div>
      )}
      <button
        className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
        type="submit"
      >
        Aplicar filtros
      </button>
    </form>
  );
}
