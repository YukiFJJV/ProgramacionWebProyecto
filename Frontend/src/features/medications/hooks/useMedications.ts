import { useCallback, useEffect, useState } from 'react';
import { getMedications } from '../api/medicationsApi';
import type {
  MedicationQueryDto,
  MedicationResponseDto,
  PageResponseDto,
} from '../types/medications';

interface MedicationsState {
  data: PageResponseDto<MedicationResponseDto> | null;
  error: string | null;
  isLoading: boolean;
}

export function useMedications(query: MedicationQueryDto, enabled = true) {
  const [state, setState] = useState<MedicationsState>({
    data: null,
    error: null,
    isLoading: true,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, error: null, isLoading: true }));

    getMedications(query, controller.signal)
      .then((data) => setState({ data, error: null, isLoading: false }))
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          data: null,
          error:
            requestError instanceof Error
              ? requestError.message
              : 'No se pudo cargar el catálogo de medicamentos.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [enabled, query, reloadKey]);

  return { ...state, reload };
}
