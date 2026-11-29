import { useCallback, useEffect, useState } from 'react';
import { getPatient } from '../api/patientsApi';
import type { PatientResponseDto } from '../types/patients';

interface PatientState {
  data: PatientResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function usePatient(patientId: string | null) {
  const [state, setState] = useState<PatientState>({
    data: null,
    error: null,
    isLoading: false,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!patientId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getPatient(patientId, controller.signal)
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
              : 'No se pudo cargar el perfil del paciente.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [patientId, reloadKey]);

  return { ...state, reload };
}
