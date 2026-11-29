import { useEffect, useState } from 'react';
import { getUsers } from '../api/usersApi';
import type {
  PageResponseDto,
  UserQueryDto,
  UserResponseDto,
} from '../types/users';

interface UsersState {
  data: PageResponseDto<UserResponseDto> | null;
  error: string | null;
  isLoading: boolean;
}

export function useUsers(query: UserQueryDto) {
  const [state, setState] = useState<UsersState>({
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState((current) => ({ ...current, error: null, isLoading: true }));

    getUsers(query, controller.signal)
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
              : 'No se pudo cargar la lista de usuarios.',
          isLoading: false,
        }));
      });

    return () => controller.abort();
  }, [
    query.page,
    query.pageSize,
    query.roleId,
    query.search,
    query.sortBy,
    query.sortDirection,
  ]);

  return state;
}
