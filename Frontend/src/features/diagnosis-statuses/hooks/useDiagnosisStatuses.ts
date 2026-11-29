import { useCallback, useEffect, useState } from 'react';
import { getDiagnosisStatuses } from '../api/diagnosisStatusesApi';
import type { DiagnosisStatusResponseDto } from '../types/diagnosisStatuses';

interface DiagnosisStatusesState {
  data: DiagnosisStatusResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
}

export function useDiagnosisStatuses() {
  const [state, setState] = useState<DiagnosisStatusesState>({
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

    getDiagnosisStatuses(controller.signal)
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
              : 'No se pudieron cargar los estados de diagnóstico.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [reloadKey]);

  return { ...state, reload };
}
