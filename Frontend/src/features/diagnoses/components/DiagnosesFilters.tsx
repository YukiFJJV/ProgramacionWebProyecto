import { useState, type FormEvent } from 'react';
import type { DiagnosisQueryDto } from '../types/diagnoses';

interface DiagnosesFiltersProps {
  onApply: (query: DiagnosisQueryDto) => void;
}

export function DiagnosesFilters({ onApply }: DiagnosesFiltersProps) {
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(20);
  const [sortDirection, setSortDirection] =
    useState<DiagnosisQueryDto['sortDirection']>('asc');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({
      search: search.trim(),
      page: 1,
      pageSize,
      sortDirection,
    });
  }

  return (
    <form
      className="grid gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
      onSubmit={handleSubmit}
    >
      <label className="grid gap-2 text-sm font-medium text-on-surface sm:col-span-2">
        Buscar diagnóstico
        <input
          className="rounded-lg bg-surface-container-low px-4 py-3 text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          maxLength={200}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Nombre del diagnóstico"
          type="search"
          value={search}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Dirección
        <select
          className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) =>
            setSortDirection(
              event.target.value as DiagnosisQueryDto['sortDirection'],
            )
          }
          value={sortDirection}
        >
          <option value="asc">Ascendente</option>
          <option value="desc">Descendente</option>
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Resultados por página
        <select
          className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setPageSize(Number(event.target.value))}
          value={pageSize}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </label>
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container sm:col-span-2 lg:col-span-4"
        type="submit"
      >
        Aplicar filtros
      </button>
    </form>
  );
}
