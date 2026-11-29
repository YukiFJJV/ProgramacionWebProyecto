import { useCallback, useEffect, useState } from 'react';
import { getSpecialties } from '../api/specialtiesApi';
import type { SpecialtyResponseDto } from '../types/specialties';

interface SpecialtiesState {
  data: SpecialtyResponseDto[] | null;
  error: string | null;
  isLoading: boolean;
}

export function useSpecialties() {
  const [state, setState] = useState<SpecialtiesState>({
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

    getSpecialties(controller.signal)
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
              : 'No se pudo cargar el catálogo de especialidades.',
          isLoading: false,
        }));
      });

    return () => controller.abort();
  }, [reloadKey]);

  return { ...state, reload };
}
