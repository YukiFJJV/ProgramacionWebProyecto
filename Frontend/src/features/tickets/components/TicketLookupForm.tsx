import { useState } from 'react';
import type { FormEvent } from 'react';
import { TicketField } from './TicketField';

interface TicketLookupFormProps {
  onLookup: (ticketId: string) => void;
}

const guidPattern = '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}';

export function TicketLookupForm({ onLookup }: TicketLookupFormProps) {
  const [ticketId, setTicketId] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onLookup(ticketId.trim());
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <TicketField
        id="ticket_id"
        label="ID del ticket"
        onChange={setTicketId}
        value={ticketId}
        helperText="El controlador no ofrece un listado; consulta el ID que se entregó al crear el ticket."
        inputProps={{
          pattern: guidPattern,
          placeholder: 'UUID del ticket',
          required: true,
          title: 'Ingresa un UUID válido de ticket.',
        }}
      />
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
        type="submit"
      >
        Consultar ticket
      </button>
    </form>
  );
}
