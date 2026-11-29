import { useCallback, useEffect, useState } from 'react';
import { getRecord } from '../api/recordsApi';
import type { RecordDetailResponseDto } from '../types/records';

interface RecordState {
  data: RecordDetailResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useRecord(recordId: string | null) {
  const [state, setState] = useState<RecordState>({
    data: null,
    error: null,
    isLoading: false,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!recordId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getRecord(recordId, controller.signal)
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
              : 'No se pudo cargar el expediente.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [recordId, reloadKey]);

  return { ...state, reload };
}
