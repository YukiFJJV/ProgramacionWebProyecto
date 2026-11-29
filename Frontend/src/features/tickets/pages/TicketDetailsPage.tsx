import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { reviewTicket } from '../api/ticketsApi';
import {
  TicketFeedback,
  TicketReviewForm,
  TicketSummary,
} from '../components';
import { useTicket } from '../hooks/useTicket';
import { useTicketMutation } from '../hooks/useTicketMutation';
import type { TicketResponseDto, ReviewTicketRequestDto } from '../types/tickets';
import { useAuth } from '../../../shared/auth/AuthContext';

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function TicketDetailsPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const validTicketId = ticketId && guidPattern.test(ticketId) ? ticketId : '';
  const { role } = useAuth();
  const { data: loadedTicket, error, isLoading } = useTicket(validTicketId);
  const {
    execute,
    error: reviewError,
    isLoading: isReviewing,
  } = useTicketMutation(reviewTicket);
  const [reviewedTicket, setReviewedTicket] = useState<{
    ticketId: string;
    ticket: TicketResponseDto;
  } | null>(null);
  const ticket =
    reviewedTicket?.ticketId === validTicketId
      ? reviewedTicket.ticket
      : loadedTicket;
  const canReview = role === 'ADMIN' || role === 'SUPER_ADMIN';

  if (!validTicketId) {
    return <Navigate to="/tickets" replace />;
  }

  async function handleReview(
    request: ReviewTicketRequestDto,
  ): Promise<TicketResponseDto | null> {
    const result = await execute(validTicketId, request);
    if (result) {
      setReviewedTicket({ ticketId: validTicketId, ticket: result });
    }
    return result;
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[900px] space-y-7">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/tickets">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a consultar tickets
        </Link>
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Seguimiento confidencial
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">Ticket</h1>
        </header>
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando ticket…
          </p>
        )}
        {error && <TicketFeedback tone="error">{error}</TicketFeedback>}
        {ticket && (
          <>
            <TicketSummary ticket={ticket} />
            {canReview && ticket.estado_ticket === 'EnRevision' && (
              <TicketReviewForm
                error={reviewError}
                isLoading={isReviewing}
                key={ticket.ticket_id}
                onSubmit={handleReview}
                ticket={ticket}
              />
            )}
            {canReview && ticket.estado_ticket !== 'EnRevision' && (
              <TicketFeedback tone="success">
                Este ticket ya fue resuelto y no admite otra revisión.
              </TicketFeedback>
            )}
          </>
        )}
      </div>
    </main>
  );
}
