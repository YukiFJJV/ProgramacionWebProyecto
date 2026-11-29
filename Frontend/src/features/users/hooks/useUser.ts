import { useEffect, useState } from 'react';
import { getUser } from '../api/usersApi';
import type { UserResponseDto } from '../types/users';

interface UserState {
  data: UserResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useUser(userId: string) {
  const [state, setState] = useState<UserState>({
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    if (!userId) {
      return;
    }

    const controller = new AbortController();
    setState((current) => ({ ...current, error: null, isLoading: true }));

    getUser(userId, controller.signal)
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
              : 'No se pudo cargar este usuario.',
          isLoading: false,
        }));
      });

    return () => controller.abort();
  }, [userId]);

  return state;
}
