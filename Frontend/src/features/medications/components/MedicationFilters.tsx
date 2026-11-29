import { useState, type FormEvent } from 'react';
import type { MedicationQueryDto } from '../types/medications';
import { MedicationFeedback } from './MedicationFeedback';

interface MedicationFiltersProps {
  onApply: (query: MedicationQueryDto) => void;
}

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function MedicationFilters({ onApply }: MedicationFiltersProps) {
  const [search, setSearch] = useState('');
  const [laboratoryId, setLaboratoryId] = useState('');
  const [ingredientId, setIngredientId] = useState('');
  const [pageSize, setPageSize] = useState(20);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const trimmedLaboratoryId = laboratoryId.trim();
    const trimmedIngredientId = ingredientId.trim();

    if (
      (trimmedLaboratoryId && !guidPattern.test(trimmedLaboratoryId)) ||
      (trimmedIngredientId && !guidPattern.test(trimmedIngredientId))
    ) {
      setError('Los filtros por laboratorio e ingrediente deben ser GUID válidos.');
      return;
    }

    onApply({
      search: search.trim(),
      laboratoryId: trimmedLaboratoryId,
      ingredientId: trimmedIngredientId,
      page: 1,
      pageSize,
    });
  }

  return (
    <form
      className="space-y-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-2 text-sm font-medium text-on-surface sm:col-span-2">
          Buscar por medicamento, laboratorio o principio activo
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            maxLength={200}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nombre del medicamento"
            type="search"
            value={search}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          ID del laboratorio
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setLaboratoryId(event.target.value)}
            placeholder="GUID (opcional)"
            value={laboratoryId}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          ID del principio activo
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setIngredientId(event.target.value)}
            placeholder="GUID (opcional)"
            value={ingredientId}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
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
      </div>
      {error && <MedicationFeedback>{error}</MedicationFeedback>}
      <button
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container sm:w-auto"
        type="submit"
      >
        Aplicar filtros
      </button>
    </form>
  );
}
