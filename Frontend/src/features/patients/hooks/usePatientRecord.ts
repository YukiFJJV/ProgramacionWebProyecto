import { useEffect, useState } from 'react';
import { getPatientRecord } from '../api/patientsApi';
import type { RecordDetailResponseDto } from '../types/patients';

interface PatientRecordState {
  data: RecordDetailResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function usePatientRecord(patientId: string | null) {
  const [state, setState] = useState<PatientRecordState>({
    data: null,
    error: null,
    isLoading: false,
  });

  useEffect(() => {
    if (!patientId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getPatientRecord(patientId, controller.signal)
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
              : 'No se pudo cargar el expediente del paciente.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [patientId]);

  return state;
}
