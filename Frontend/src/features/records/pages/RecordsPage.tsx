import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RecordCreateForm,
  RecordDetails,
  RecordFeedback,
  RecordLookupForm,
} from '../components';
import { useRecord } from '../hooks/useRecord';

export function RecordsPage() {
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const {
    data: record,
    error,
    isLoading,
    reload,
  } = useRecord(selectedRecordId);

  function handleLookup(recordId: string) {
    if (recordId === selectedRecordId) {
      reload();
      return;
    }

    setSelectedRecordId(recordId);
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1000px] space-y-7">
        <header>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/session"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_back
            </span>
            Volver a mi sesión
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Atención clínica
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Expedientes clínicos
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            Administra de forma confidencial el expediente de pacientes bajo tu
            atención. Las operaciones requieren una relación asistencial activa.
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-2">
          <RecordCreateForm onCreated={setSelectedRecordId} />
          <RecordLookupForm isLoading={isLoading} onLookup={handleLookup} />
        </div>

        {error && (
          <section aria-live="polite" className="space-y-3">
            <RecordFeedback>{error}</RecordFeedback>
            <button
              className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              onClick={reload}
              type="button"
            >
              Reintentar consulta
            </button>
          </section>
        )}

        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando expediente…
          </p>
        )}

        {record && !isLoading && (
          <RecordDetails onChanged={reload} record={record} />
        )}
      </div>
    </main>
  );
}
