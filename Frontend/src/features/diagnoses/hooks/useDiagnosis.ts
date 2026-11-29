import { useCallback, useEffect, useState } from 'react';
import { getDiagnosis } from '../api/diagnosesApi';
import type { DiagnosisDetailResponseDto } from '../types/diagnoses';

interface DiagnosisState {
  data: DiagnosisDetailResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useDiagnosis(diagnosisId: string | null) {
  const [state, setState] = useState<DiagnosisState>({
    data: null,
    error: null,
    isLoading: false,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!diagnosisId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getDiagnosis(diagnosisId, controller.signal)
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
              : 'No se pudo cargar el diagnóstico.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [diagnosisId, reloadKey]);

  return { ...state, reload };
}
