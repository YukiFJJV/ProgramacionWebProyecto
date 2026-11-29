import { useEffect, useState } from 'react';
import { getTenantRegistrationLink } from '../api/tenantsApi';
import type { TenantRegistrationLinkLookupDto } from '../types/tenants';

interface RegistrationLinkState {
  data: TenantRegistrationLinkLookupDto | null;
  error: string | null;
  isLoading: boolean;
}

const linkTokenPattern = /^psylink\.[a-z0-9-]{1,53}[a-z0-9]{10}\.com$/;

export function useTenantRegistrationLink(linkToken: string) {
  const [state, setState] = useState<RegistrationLinkState>({
    data: null,
    error: null,
    isLoading: false,
  });

  useEffect(() => {
    if (!linkToken || !linkTokenPattern.test(linkToken)) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getTenantRegistrationLink(linkToken, controller.signal)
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
              : 'No se pudo consultar el enlace de registro.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [linkToken]);

  return state;
}
