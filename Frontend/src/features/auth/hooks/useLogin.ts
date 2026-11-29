import { useState } from 'react';
import { login } from '../api/authApi';
import type { LoginRequest } from '../types/auth';
import { useAuth } from '../../../shared/auth/AuthContext';

export function useLogin() {
  const { signIn } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(request: LoginRequest): Promise<boolean> {
    setError(null);
    setIsLoading(true);

    try {
      const response = await login(request);
      signIn(response);
      return true;
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Ocurrió un error inesperado. Inténtalo de nuevo.',
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  }

  return { submit, isLoading, error };
}
