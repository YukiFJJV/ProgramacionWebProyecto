import { useEffect, useState } from 'react';
import { getTicket } from '../api/ticketsApi';
import type { TicketResponseDto } from '../types/tickets';

interface TicketState {
  data: TicketResponseDto | null;
  error: string | null;
  isLoading: boolean;
}

export function useTicket(ticketId: string) {
  const [state, setState] = useState<TicketState>({
    data: null,
    error: null,
    isLoading: true,
  });

  useEffect(() => {
    if (!ticketId) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, isLoading: true });

    getTicket(ticketId, controller.signal)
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
              : 'No se pudo cargar el ticket.',
          isLoading: false,
        });
      });

    return () => controller.abort();
  }, [ticketId]);

  return state;
}
