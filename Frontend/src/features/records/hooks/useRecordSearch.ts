import { useCallback, useEffect, useState } from 'react';
import { searchRecords } from '../api/recordsApi';
import type {
  RecordSearchQueryDto,
  RecordSearchResponseDto,
} from '../types/records';

interface SearchState {
  data: RecordSearchResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useRecordSearch(query: RecordSearchQueryDto, enabled: boolean) {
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

    searchRecords(query, controller.signal)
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
              : 'No se pudieron buscar expedientes.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [enabled, query, reloadKey]);

  return { ...state, reload };
}
