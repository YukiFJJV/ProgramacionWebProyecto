import { useEffect, useState } from 'react';
import { getTenant } from '../api/tenantsApi';
import type { TenantResponseDto } from '../types/tenants';

interface TenantState {
  data: TenantResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useTenant(tenantId: string) {
  const [state, setState] = useState<TenantState>({
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    if (!tenantId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getTenant(tenantId, controller.signal)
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
              : 'No se pudo cargar esta empresa.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [tenantId]);

  return state;
}
