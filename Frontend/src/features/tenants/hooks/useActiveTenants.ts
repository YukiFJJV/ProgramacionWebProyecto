import { useEffect, useState } from 'react';
import { getTenants } from '../api/tenantsApi';
import type { TenantResponseDto } from '../types/tenants';

interface ActiveTenantsState {
  data: TenantResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
}

export function useActiveTenants(enabled: boolean): ActiveTenantsState {
  const [state, setState] = useState<ActiveTenantsState>({
    data: null,
    error: null,
    isLoading: enabled,
  });

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, error: null, isLoading: true }));

    const query = {
      active: true,
      page: 1,
      pageSize: 100,
      sortBy: 'name' as const,
      sortDirection: 'asc' as const,
    };

    getTenants(query, controller.signal)
      .then(async (firstPage) => {
        const remainingPages = await Promise.all(
          Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, (_, index) =>
            getTenants(
              { ...query, page: index + 2 },
              controller.signal,
            ),
          ),
        );

        if (!controller.signal.aborted) {
          setState({
            data: [firstPage, ...remainingPages].flatMap((page) => page.items),
            error: null,
            isLoading: false,
          });
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setState((current) => ({
            ...current,
            error:
              requestError instanceof Error
                ? requestError.message
                : 'No se pudieron cargar las empresas activas.',
            isLoading: false,
          }));
        }
      });

    return () => controller.abort();
  }, [enabled]);

  return state;
}
