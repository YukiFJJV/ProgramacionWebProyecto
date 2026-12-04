import { useCallback, useEffect, useState } from 'react';
import { searchRecordAppointmentCandidates } from '../api/recordsApi';
import type {
  RecordAppointmentCandidateSearchQueryDto,
  RecordAppointmentCandidateSearchResponseDto,
} from '../types/records';

interface SearchState {
  data: RecordAppointmentCandidateSearchResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useRecordAppointmentCandidates(
  query: RecordAppointmentCandidateSearchQueryDto,
  enabled: boolean,
) {
  const [state, setState] = useState<SearchState>({
    data: null,
    error: null,
    isLoading: false,
  });
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, error: null, isLoading: true }));

    searchRecordAppointmentCandidates(query, controller.signal)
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
              : 'No se pudieron cargar las citas elegibles.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [enabled, query, reloadKey]);

  return { ...state, reload };
}
