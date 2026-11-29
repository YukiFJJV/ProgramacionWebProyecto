import { useCallback, useState } from 'react';

type Mutation<TResult, TArgs extends unknown[]> = (
  ...args: TArgs
) => Promise<TResult>;

export function usePsychologistMutation<TResult, TArgs extends unknown[]>(
  mutation: Mutation<TResult, TArgs>,
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return await mutation(...args);
      } catch (requestError: unknown) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'No se pudo completar la operación.',
        );
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [mutation],
  );

  return { execute, isLoading, error };
}
