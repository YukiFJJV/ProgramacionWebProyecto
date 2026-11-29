import { useEffect, useState } from 'react';
import { getTenants } from '../api/tenantsApi';
import type {
  PageResponseDto,
  TenantQueryDto,
  TenantResponseDto,
} from '../types/tenants';

interface TenantsState {
  data: PageResponseDto<TenantResponseDto> | null;
  error: string | null;
  isLoading: boolean;
}

export function useTenants(query: TenantQueryDto) {
  const [state, setState] = useState<TenantsState>({
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, error: null, isLoading: true }));

    getTenants(query, controller.signal)
      .then((data) => setState({ data, error: null, isLoading: false }))
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setState((current) => ({
          ...current,
          error:
            requestError instanceof Error
              ? requestError.message
              : 'No se pudo cargar la lista de empresas.',
          isLoading: false,
        }));
      });

    return () => controller.abort();
  }, [
    query.active,
    query.page,
    query.pageSize,
    query.search,
    query.sortBy,
    query.sortDirection,
  ]);

  return state;
}
