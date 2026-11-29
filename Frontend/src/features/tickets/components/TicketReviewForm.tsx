import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  TicketResponseDto,
  TicketStatus,
  ReviewTicketRequestDto,
} from '../types/tickets';
import { TicketFeedback } from './TicketFeedback';
import { TicketField } from './TicketField';

interface TicketReviewFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: ReviewTicketRequestDto) => Promise<TicketResponseDto | null>;
  ticket: TicketResponseDto;
}

function isTicketStatus(value: string): value is TicketStatus {
  return value === 'EnRevision' || value === 'Aprobado' || value === 'Denegado';
}

export function TicketReviewForm({
  error,
  isLoading,
  onSubmit,
  ticket,
}: TicketReviewFormProps) {
  const [status, setStatus] = useState<TicketStatus>('EnRevision');
  const [details, setDetails] = useState(ticket.detalles);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(false);
    const result = await onSubmit({
      estado_ticket: status,
      detalles: details.trim(),
    });
    setSuccess(result !== null);
    if (result) {
      setStatus(result.estado_ticket);
      setDetails(result.detalles);
    }
  }

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <h2 className="font-editorial text-2xl tracking-tight">Revisión administrativa</h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        Esta acción puede activar o eliminar el tenant según el resultado. Revisa los detalles antes de resolver.
      </p>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block text-sm font-semibold text-on-surface" htmlFor="estado_ticket">
          Estado de la revisión
          <select
            className="mt-2 w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
            id="estado_ticket"
            onChange={(event) => {
              if (isTicketStatus(event.target.value)) {
                setStatus(event.target.value);
              }
            }}
            value={status}
          >
            <option value="EnRevision">En revisión</option>
            <option value="Aprobado">Aprobar</option>
            <option value="Denegado">Denegar</option>
          </select>
        </label>
        <TicketField
          id="review_details"
          label="Observaciones"
          onChange={setDetails}
          value={details}
          multiline
          textareaProps={{ maxLength: 2000, required: true, rows: 5 }}
        />
        {error && <TicketFeedback tone="error">{error}</TicketFeedback>}
        {success && (
          <TicketFeedback tone="success">
            La revisión se guardó correctamente.
          </TicketFeedback>
        )}
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Guardando revisión…' : 'Guardar revisión'}
        </button>
      </form>
    </section>
  );
}
