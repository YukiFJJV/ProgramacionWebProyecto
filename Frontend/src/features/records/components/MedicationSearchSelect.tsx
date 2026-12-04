import { useEffect, useMemo, useState } from 'react';
import { useMedications } from '../../medications/hooks/useMedications';
import type {
  MedicationQueryDto,
  MedicationResponseDto,
} from '../../medications/types/medications';
import { RecordFeedback } from './RecordFeedback';
import { RecordField } from './RecordField';

interface MedicationSearchSelectProps {
  id: string;
  initialMedication?: MedicationResponseDto | null;
  onSelect: (medication: MedicationResponseDto | null) => void;
  selectedMedicationId: string | null;
}

export function MedicationSearchSelect({
  id,
  initialMedication = null,
  onSelect,
  selectedMedicationId,
}: MedicationSearchSelectProps) {
  const [searchTerm, setSearchTerm] = useState(initialMedication?.name ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMedication, setSelectedMedication] =
    useState<MedicationResponseDto | null>(initialMedication);
  const query = useMemo<MedicationQueryDto>(
    () => ({
      search: debouncedSearch,
      page,
      pageSize: 10,
    }),
    [debouncedSearch, page],
  );
  const search = useMedications(
    query,
    debouncedSearch.length >= 2 && !selectedMedicationId,
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    if (!selectedMedicationId) {
      setSelectedMedication(null);
    } else if (selectedMedicationId === initialMedication?.medicationId) {
      setSelectedMedication(initialMedication);
    }
  }, [initialMedication, selectedMedicationId]);

  function clearSelection() {
    setSelectedMedication(null);
    setSearchTerm('');
    onSelect(null);
  }

  return (
    <div className="space-y-3">
      <RecordField htmlFor={id} label="Buscar medicamento">
        <input
          autoComplete="off"
          className="w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
          id={id}
          maxLength={200}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setSelectedMedication(null);
            onSelect(null);
          }}
          placeholder="Escribe al menos 2 caracteres"
          type="search"
          value={searchTerm}
        />
      </RecordField>
      <p className="text-xs text-on-surface-variant">
        La búsqueda ignora mayúsculas, pero no normaliza tildes.
      </p>

      {selectedMedication && (
        <section
          aria-live="polite"
          className="rounded-lg bg-surface-container-lowest p-4"
        >
          <h4 className="font-semibold text-on-surface">
            {selectedMedication.name}
          </h4>
          <p className="mt-1 text-sm text-on-surface-variant">
            {selectedMedication.presentation} · {selectedMedication.content}
          </p>
          <p className="mt-2 text-sm text-on-surface-variant">
            Laboratorio: {selectedMedication.laboratory?.name ?? 'Sin laboratorio asignado'}
          </p>
          <p className="mt-2 text-sm text-on-surface-variant">
            Principios activos:{' '}
            {selectedMedication.ingredients.length > 0
              ? selectedMedication.ingredients
                  .map((ingredient) => ingredient.name)
                  .join(', ')
              : 'No registrados'}
          </p>
          <button
            className="mt-3 text-sm font-semibold text-primary"
            onClick={clearSelection}
            type="button"
          >
            Quitar selección
          </button>
        </section>
      )}

      {search.isLoading && (
        <p aria-live="polite" className="text-sm text-on-surface-variant">
          Buscando medicamentos…
        </p>
      )}
      {search.error && <RecordFeedback>{search.error}</RecordFeedback>}
      {!selectedMedicationId && search.data && !search.isLoading && (
        <>
          {search.data.items.length === 0 ? (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              No se encontraron medicamentos con ese nombre.
            </p>
          ) : (
            <ul aria-label="Resultados de medicamentos" className="space-y-2">
              {search.data.items.map((medication) => (
                <li key={medication.medicationId}>
                  <button
                    className="w-full rounded-lg bg-surface-container-lowest p-4 text-left transition-colors hover:bg-surface-container-high"
                    onClick={() => {
                      setSelectedMedication(medication);
                      setSearchTerm(medication.name);
                      onSelect(medication);
                    }}
                    type="button"
                  >
                    <span className="block font-semibold text-on-surface">
                      {medication.name}
                    </span>
                    <span className="mt-1 block text-sm text-on-surface-variant">
                      {medication.presentation} · {medication.content}
                    </span>
                    <span className="mt-1 block text-sm text-on-surface-variant">
                      {medication.laboratory?.name ?? 'Sin laboratorio asignado'}
                    </span>
                    <span className="mt-1 block text-xs text-on-surface-variant">
                      Principios activos:{' '}
                      {medication.ingredients.length > 0
                        ? medication.ingredients
                            .map((ingredient) => ingredient.name)
                            .join(', ')
                        : 'No registrados'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {search.data.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-on-surface-variant">
                Página {search.data.page} de {search.data.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  className="rounded-lg bg-surface-container px-3 py-2 font-semibold text-primary disabled:opacity-50"
                  disabled={!search.data.hasPrevious}
                  onClick={() => setPage((current) => current - 1)}
                  type="button"
                >
                  Anterior
                </button>
                <button
                  className="rounded-lg bg-surface-container px-3 py-2 font-semibold text-primary disabled:opacity-50"
                  disabled={!search.data.hasNext}
                  onClick={() => setPage((current) => current + 1)}
                  type="button"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {!selectedMedicationId && searchTerm.trim().length > 0 && searchTerm.trim().length < 2 && (
        <p className="text-sm text-on-surface-variant">
          Escribe al menos 2 caracteres para buscar.
        </p>
      )}
    </div>
  );
}
