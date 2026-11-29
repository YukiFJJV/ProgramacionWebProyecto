import { useCallback, useEffect, useState } from 'react';
import { getPsychologistSchedules } from '../api/psychologistsApi';
import type { ScheduleResponseDto } from '../types/psychologists';

interface SchedulesState {
  data: ScheduleResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
}

export function usePsychologistSchedules(psychologistId: string | null) {
  const [state, setState] = useState<SchedulesState>({
    data: null,
    error: null,
    isLoading: true,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!psychologistId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getPsychologistSchedules(psychologistId, controller.signal)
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
              : 'No se pudieron cargar los horarios.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [psychologistId, reloadKey]);

  return { ...state, reload };
}
