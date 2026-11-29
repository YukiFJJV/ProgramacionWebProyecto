import { useState, type FormEvent } from 'react';
import { RecordField } from './RecordField';

interface RecordLookupFormProps {
  isLoading: boolean;
  onLookup: (recordId: string) => void;
}

const guidPattern = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

export function RecordLookupForm({
  isLoading,
  onLookup,
}: RecordLookupFormProps) {
  const [recordId, setRecordId] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onLookup(recordId.trim());
  }

  return (
    <form
      className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8"
      onSubmit={handleSubmit}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Expediente existente
      </p>
      <h2 className="mt-2 font-editorial text-2xl tracking-tight">
        Consultar por identificador
      </h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        No hay un endpoint de listado; ingresa el UUID del expediente que deseas
        consultar.
      </p>
      <div className="space-y-5">
        <RecordField htmlFor="record-lookup-id" label="ID del expediente">
          <input
            autoComplete="off"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="record-lookup-id"
            onChange={(event) => setRecordId(event.target.value)}
            pattern={guidPattern}
            required
            title="Ingresa un UUID válido."
            value={recordId}
          />
        </RecordField>
        <button
          className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Consultando…' : 'Consultar expediente'}
        </button>
      </div>
    </form>
  );
}
