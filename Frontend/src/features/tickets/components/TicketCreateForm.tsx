import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  CreateTicketRequestDto,
  TicketResponseDto,
} from '../types/tickets';
import { TicketFeedback } from './TicketFeedback';
import { TicketField } from './TicketField';
import { TicketSummary } from './TicketSummary';

interface TicketCreateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: CreateTicketRequestDto) => Promise<TicketResponseDto | null>;
}

const guidPattern = '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}';

export function TicketCreateForm({
  error,
  isLoading,
  onSubmit,
}: TicketCreateFormProps) {
  const [tenantId, setTenantId] = useState('');
  const [details, setDetails] = useState('');
  const [createdTicket, setCreatedTicket] = useState<TicketResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatedTicket(
      await onSubmit({
        tenant_id: tenantId.trim(),
        detalles: details.trim(),
      }),
    );
  }

  if (createdTicket) {
    return (
      <div className="space-y-5">
        <TicketFeedback tone="success">
          Ticket creado. Guarda su ID para consultarlo después.
        </TicketFeedback>
        <TicketSummary ticket={createdTicket} />
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <TicketField
        id="tenant_id"
        label="ID del tenant inactivo"
        onChange={setTenantId}
        value={tenantId}
        helperText="TicketsController no lista tenants; ingresa el UUID que recibiste al registrar la empresa."
        inputProps={{
          pattern: guidPattern,
          placeholder: 'UUID del tenant',
          required: true,
          title: 'Ingresa un UUID válido de tenant.',
        }}
      />
      <TicketField
        id="detalles"
        label="Detalles de la solicitud"
        onChange={setDetails}
        value={details}
        multiline
        textareaProps={{
          maxLength: 2000,
          placeholder: 'Describe brevemente la solicitud de aprobación.',
          required: true,
          rows: 5,
        }}
      />
      {error && <TicketFeedback tone="error">{error}</TicketFeedback>}
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Enviando solicitud…' : 'Enviar solicitud'}
      </button>
    </form>
  );
}
