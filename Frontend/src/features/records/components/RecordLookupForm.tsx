import { useEffect, useMemo, useState } from 'react';
import { useRecordSearch } from '../hooks/useRecordSearch';
import { RecordFeedback } from './RecordFeedback';
import { RecordField } from './RecordField';

interface RecordLookupFormProps {
  isLoading: boolean;
  onLookup: (recordId: string) => void;
}

export function RecordLookupForm({
  isLoading,
  onLookup,
}: RecordLookupFormProps) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      300,
    );
    return () => window.clearTimeout(timeout);
  }, [search]);

  const query = useMemo(
    () => ({ search: debouncedSearch, page, pageSize: 10 }),
    [debouncedSearch, page],
  );
  const results = useRecordSearch(query, Boolean(debouncedSearch));
  const isDebouncing = search.trim() !== debouncedSearch;

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        Expediente existente
      </p>
      <h2 className="mt-2 font-editorial text-2xl tracking-tight">
        Consultar expediente
      </h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        Busca por nombre o correo. Solo aparecen expedientes de pacientes con
        relación asistencial activa.
      </p>
      <div className="space-y-5">
        <RecordField htmlFor="record-lookup-search" label="Nombre o correo del paciente">
          <input
            autoComplete="off"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="record-lookup-search"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Nombre o correo"
            type="search"
            value={search}
          />
        </RecordField>
        {!search.trim() && (
          <p className="text-sm text-on-surface-variant">
            Escribe un nombre o correo para buscar expedientes.
          </p>
        )}
        {(isDebouncing || results.isLoading) && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Buscando expedientes…
          </p>
        )}
        {!isDebouncing && results.error && (
          <RecordFeedback>{results.error}</RecordFeedback>
        )}
        {!isDebouncing &&
          !results.isLoading &&
          !results.error &&
          search.trim() &&
          results.data?.items.length === 0 && (
            <p className="text-sm text-on-surface-variant">
              No se encontraron expedientes para ese nombre o correo.
            </p>
          )}
        {!isDebouncing &&
          !results.isLoading &&
          results.data &&
          results.data.items.length > 0 && (
            <>
              <ul className="space-y-2" aria-label="Expedientes encontrados">
                {results.data.items.map((record) => (
                  <li key={record.recordId}>
                    <button
                      className="w-full rounded-lg border border-outline-variant px-4 py-3 text-left text-sm transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={isLoading}
                      onClick={() => onLookup(record.recordId)}
                      type="button"
                    >
                      <span className="block font-semibold text-on-surface">
                        {record.patientFirstName} {record.patientLastName}
                      </span>
                      <span className="mt-1 block text-on-surface-variant">
                        {record.patientEmail}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {results.data.totalPages > 1 && (
                <div className="flex items-center justify-between text-sm">
                  <button
                    className="rounded-md px-3 py-2 text-primary disabled:opacity-50"
                    disabled={!results.data.hasPrevious || results.isLoading}
                    onClick={() => setPage((current) => current - 1)}
                    type="button"
                  >
                    Anterior
                  </button>
                  <span className="text-on-surface-variant">
                    Página {results.data.page} de {results.data.totalPages}
                  </span>
                  <button
                    className="rounded-md px-3 py-2 text-primary disabled:opacity-50"
                    disabled={!results.data.hasNext || results.isLoading}
                    onClick={() => setPage((current) => current + 1)}
                    type="button"
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </>
          )}
      </div>
    </section>
  );
}
