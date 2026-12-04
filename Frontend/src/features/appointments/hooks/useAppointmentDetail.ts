import { useCallback, useEffect, useState } from 'react';
import { getAppointmentDetail } from '../api/appointmentsApi';
import type { AppointmentDetailResponseDto } from '../types/appointments';

interface AppointmentDetailState {
  data: AppointmentDetailResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useAppointmentDetail(appointmentId: string | null) {
  const [state, setState] = useState<AppointmentDetailState>({
    data: null,
    error: null,
    isLoading: false,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!appointmentId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getAppointmentDetail(appointmentId, controller.signal)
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
              : 'No se pudo cargar el detalle de la cita.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [appointmentId, reloadKey]);

  return { ...state, reload };
}
