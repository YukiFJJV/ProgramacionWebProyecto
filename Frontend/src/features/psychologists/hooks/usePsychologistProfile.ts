import { useCallback, useEffect, useState } from 'react';
import {
  getCurrentPsychologistProfile,
  getPsychologistProfile,
} from '../api/psychologistsApi';
import type { PsychologistDetailResponseDto } from '../types/psychologists';

interface ProfileState {
  data: PsychologistDetailResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function usePsychologistProfile(psychologistId?: string) {
  const [state, setState] = useState<ProfileState>({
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

    const request = psychologistId
      ? getPsychologistProfile(psychologistId, controller.signal)
      : getCurrentPsychologistProfile(controller.signal);

    request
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
              : 'No se pudo cargar el perfil del psicólogo.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [psychologistId, reloadKey]);

  return { ...state, reload };
}
