import { useCallback, useEffect, useState } from 'react';
import { getPatientDiagnoses } from '../api/patientsApi';
import type { PatientDiagnosisResponseDto } from '../types/patients';

interface PatientDiagnosesState {
  data: PatientDiagnosisResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
}

export function usePatientDiagnoses(patientId: string) {
  const [state, setState] = useState<PatientDiagnosesState>({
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
    setState({ data: null, error: null, isLoading: true });

    getPatientDiagnoses(patientId, controller.signal)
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
              : 'No se pudieron cargar los diagnósticos.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [patientId, reloadKey]);

  return { ...state, reload };
}
