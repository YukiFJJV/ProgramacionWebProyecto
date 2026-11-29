import type { MedicationCatalogs } from '../hooks/useMedicationCatalogs';
import { MedicationFeedback } from './MedicationFeedback';

interface MedicationCatalogFiltersProps {
  catalogs: MedicationCatalogs;
  ingredientId: string;
  laboratoryId: string;
  onIngredientChange: (value: string) => void;
  onLaboratoryChange: (value: string) => void;
}

export function MedicationCatalogFilters({
  catalogs,
  ingredientId,
  laboratoryId,
  onIngredientChange,
  onLaboratoryChange,
}: MedicationCatalogFiltersProps) {
  return (
    <>
      {catalogs.error && (
        <div className="sm:col-span-2 lg:col-span-4">
          <MedicationFeedback>{catalogs.error}</MedicationFeedback>
        </div>
      )}
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Laboratorio
        <select
          className="rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          disabled={catalogs.isLoading || !catalogs.laboratories}
          onChange={(event) => onLaboratoryChange(event.target.value)}
          value={laboratoryId}
        >
          <option value="">Todos los laboratorios</option>
          {catalogs.laboratories?.map((laboratory) => (
            <option key={laboratory.laboratoryId} value={laboratory.laboratoryId}>
              {laboratory.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Principio activo
        <select
          className="rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          disabled={catalogs.isLoading || !catalogs.activeIngredients}
          onChange={(event) => onIngredientChange(event.target.value)}
          value={ingredientId}
        >
          <option value="">Todos los principios activos</option>
          {catalogs.activeIngredients?.map((ingredient) => (
            <option key={ingredient.ingredientId} value={ingredient.ingredientId}>
              {ingredient.name}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
