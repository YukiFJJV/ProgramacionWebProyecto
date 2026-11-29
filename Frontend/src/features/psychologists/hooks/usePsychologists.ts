import { useCallback, useEffect, useState } from 'react';
import { getPsychologists } from '../api/psychologistsApi';
import type {
  PageResponseDto,
  PsychologistQueryDto,
  PsychologistSummaryResponseDto,
} from '../types/psychologists';

interface PsychologistsState {
  data: PageResponseDto<PsychologistSummaryResponseDto> | null;
  error: string | null;
  isLoading: boolean;
}

export function usePsychologists(query: PsychologistQueryDto) {
  const [state, setState] = useState<PsychologistsState>({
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

    getPsychologists(query, controller.signal)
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
              : 'No se pudo cargar el directorio de psicólogos.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [query, reloadKey]);

  return { ...state, reload };
}
