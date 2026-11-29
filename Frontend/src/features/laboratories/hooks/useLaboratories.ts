import { useCallback, useEffect, useState } from 'react';
import { getLaboratories } from '../api/laboratoriesApi';
import type { LaboratoryResponseDto } from '../types/laboratories';

interface LaboratoriesState {
  data: LaboratoryResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
}

export function useLaboratories() {
  const [state, setState] = useState<LaboratoriesState>({
    data: null,
    error: null,
    isLoading: true,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, error: null, isLoading: true }));

    getLaboratories(controller.signal)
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
              : 'No se pudieron cargar los laboratorios.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [reloadKey]);

  return { ...state, reload };
}
