import { useState, type FormEvent } from 'react';
import { useAuth } from '../../../shared/auth/AuthContext';
import type { MedicationCatalogs } from '../hooks/useMedicationCatalogs';
import type { MedicationQueryDto } from '../types/medications';
import { MedicationCatalogFilters } from './MedicationCatalogFilters';

interface MedicationFiltersProps {
  catalogs: MedicationCatalogs;
  onApply: (query: MedicationQueryDto) => void;
}

export function MedicationFilters({
  catalogs,
  onApply,
}: MedicationFiltersProps) {
  const { role } = useAuth();
  const [search, setSearch] = useState('');
  const [laboratoryId, setLaboratoryId] = useState('');
  const [ingredientId, setIngredientId] = useState('');
  const [pageSize, setPageSize] = useState(20);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({
      search: search.trim(),
      laboratoryId,
      ingredientId,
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
        {(role === 'ADMIN' || role === 'SUPER_ADMIN') && (
          <MedicationCatalogFilters
            catalogs={catalogs}
            ingredientId={ingredientId}
            laboratoryId={laboratoryId}
            onIngredientChange={setIngredientId}
            onLaboratoryChange={setLaboratoryId}
          />
        )}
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
      <button
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container sm:w-auto"
        type="submit"
      >
        Aplicar filtros
      </button>
    </form>
  );
}
