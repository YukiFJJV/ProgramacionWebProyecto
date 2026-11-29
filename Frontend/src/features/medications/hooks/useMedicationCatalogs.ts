import { useEffect, useState } from 'react';
import { getLaboratories } from '../../laboratories/api/laboratoriesApi';
import type { LaboratoryResponseDto } from '../../laboratories/types/laboratories';
import { getActiveIngredients } from '../api/medicationsApi';
import type { IngredientResponseDto } from '../types/medications';

export interface MedicationCatalogs {
  activeIngredients: IngredientResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
  laboratories: LaboratoryResponseDto[] | null;
}

export function useMedicationCatalogs(enabled: boolean): MedicationCatalogs {
  const [catalogs, setCatalogs] = useState<MedicationCatalogs>({
    activeIngredients: null,
    error: null,
    isLoading: enabled,
    laboratories: null,
  });

  useEffect(() => {
    if (!enabled) {
      setCatalogs({
        activeIngredients: null,
        error: null,
        isLoading: false,
        laboratories: null,
      });
      return;
    }

    const controller = new AbortController();
    setCatalogs((current) => ({ ...current, error: null, isLoading: true }));

    Promise.all([
      getLaboratories(controller.signal),
      getActiveIngredients(controller.signal),
    ])
      .then(([laboratories, activeIngredients]) => {
        if (!controller.signal.aborted) {
          setCatalogs({
            activeIngredients,
            error: null,
            isLoading: false,
            laboratories,
          });
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setCatalogs((current) => ({
            ...current,
            error:
              requestError instanceof Error
                ? requestError.message
                : 'No se pudieron cargar los catálogos de medicamentos.',
            isLoading: false,
          }));
        }
      });

    return () => controller.abort();
  }, [enabled]);

  return catalogs;
}
