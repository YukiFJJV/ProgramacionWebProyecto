import { useCallback, useEffect, useState } from 'react';
import { getAppointments } from '../api/appointmentsApi';
import type {
  AppointmentQueryDto,
  AppointmentResponseDto,
  PageResponseDto,
} from '../types/appointments';

interface AppointmentsState {
  data: PageResponseDto<AppointmentResponseDto> | null;
  error: string | null;
  isLoading: boolean;
}

export function useAppointments(query: AppointmentQueryDto) {
  const [state, setState] = useState<AppointmentsState>({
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

    getAppointments(query, controller.signal)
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
              : 'No se pudieron cargar las citas.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [query, reloadKey]);

  return { ...state, reload };
}
