import { useState, type FormEvent } from 'react';
import type {
  PatientQueryDto,
  PatientSortBy,
} from '../types/patients';

interface PatientsFiltersProps {
  onApply: (query: PatientQueryDto) => void;
}

export function PatientsFilters({ onApply }: PatientsFiltersProps) {
  const [search, setSearch] = useState('');
  const [psychologistId, setPsychologistId] = useState('');
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState<PatientSortBy>('firstName');
  const [sortDirection, setSortDirection] =
    useState<PatientQueryDto['sortDirection']>('asc');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({
      search,
      psychologistId,
      page: 1,
      pageSize,
      sortBy,
      sortDirection,
    });
  }

  return (
    <form
      className="grid gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
      onSubmit={handleSubmit}
    >
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Buscar paciente
        <input
          className="rounded-lg bg-surface-container-low px-4 py-3 text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Nombre o correo"
          type="search"
          value={search}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        ID de psicólogo (opcional)
        <input
          className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setPsychologistId(event.target.value)}
          placeholder="GUID"
          value={psychologistId}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Ordenar por
          <select
            className="rounded-lg bg-surface-container-low px-3 py-3 text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) =>
              setSortBy(event.target.value as PatientSortBy)
            }
            value={sortBy}
          >
            <option value="firstName">Nombre</option>
            <option value="lastName">Apellido</option>
            <option value="email">Correo</option>
            <option value="birthDate">Fecha de nacimiento</option>
            <option value="patientId">ID</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Dirección
          <select
            className="rounded-lg bg-surface-container-low px-3 py-3 text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) =>
              setSortDirection(
                event.target.value as PatientQueryDto['sortDirection'],
              )
            }
            value={sortDirection}
          >
            <option value="asc">Ascendente</option>
            <option value="desc">Descendente</option>
          </select>
        </label>
      </div>
      <label className="grid gap-2 text-sm font-medium text-on-surface sm:col-span-2 lg:col-span-1">
        Resultados por página
        <select
          className="rounded-lg bg-surface-container-low px-4 py-3 text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setPageSize(Number(event.target.value))}
          value={pageSize}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </label>
      <div className="flex items-end sm:col-span-2 lg:col-span-2">
        <button
          className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
          type="submit"
        >
          Aplicar filtros
        </button>
      </div>
    </form>
  );
}
