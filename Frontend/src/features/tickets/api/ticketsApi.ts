import { apiRequest } from '../../../shared/api/httpClient';
import type {
  CreateTicketRequestDto,
  ReviewTicketRequestDto,
  TicketResponseDto,
} from '../types/tickets';

export function createTicket(
  request: CreateTicketRequestDto,
): Promise<TicketResponseDto> {
  return apiRequest('/tickets', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function getTicket(
  ticketId: string,
  signal?: AbortSignal,
): Promise<TicketResponseDto> {
  return apiRequest(`/tickets/${encodeURIComponent(ticketId)}`, { signal });
}

export function reviewTicket(
  ticketId: string,
  request: ReviewTicketRequestDto,
): Promise<TicketResponseDto> {
  return apiRequest(`/tickets/${encodeURIComponent(ticketId)}/review`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}
