import { useCallback, useEffect, useState } from 'react';
import { getDiagnoses } from '../api/diagnosesApi';
import type {
  DiagnosisQueryDto,
  DiagnosisResponseDto,
  PageResponseDto,
} from '../types/diagnoses';

interface DiagnosesState {
  data: PageResponseDto<DiagnosisResponseDto> | null;
  error: string | null;
  isLoading: boolean;
}

export function useDiagnoses(query: DiagnosisQueryDto, enabled = true) {
  const [state, setState] = useState<DiagnosesState>({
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

    getDiagnoses(query, controller.signal)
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
              : 'No se pudo cargar el catálogo de diagnósticos.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [enabled, query, reloadKey]);

  return { ...state, reload };
}
