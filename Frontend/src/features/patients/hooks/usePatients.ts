import { useCallback, useEffect, useState } from 'react';
import { getPatients } from '../api/patientsApi';
import type {
  PageResponseDto,
  PatientQueryDto,
  PatientResponseDto,
} from '../types/patients';

interface PatientsState {
  data: PageResponseDto<PatientResponseDto> | null;
  error: string | null;
  isLoading: boolean;
}

export function usePatients(query: PatientQueryDto) {
  const [state, setState] = useState<PatientsState>({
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

    getPatients(query, controller.signal)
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
              : 'No se pudo cargar el directorio de pacientes.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [query, reloadKey]);

  return { ...state, reload };
}
