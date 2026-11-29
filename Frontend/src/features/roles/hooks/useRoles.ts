import { useCallback, useEffect, useState } from 'react';
import { getAssignableRoles } from '../api/rolesApi';
import type { RoleResponseDto } from '../types/roles';

interface RolesState {
  data: RoleResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
}

export function useRoles() {
  const [state, setState] = useState<RolesState>({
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

    getAssignableRoles(controller.signal)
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
              : 'No se pudieron cargar los roles asignables.',
          isLoading: false,
        }));
      });

    return () => controller.abort();
  }, [reloadKey]);

  return { ...state, reload };
}
