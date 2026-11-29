import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  PsychologistFeedback,
  PsychologistFilters,
  PsychologistsList,
  PsychologistsPagination,
} from '../components';
import { usePsychologists } from '../hooks/usePsychologists';
import type { PsychologistQueryDto } from '../types/psychologists';

const initialQuery: PsychologistQueryDto = {
  page: 1,
  pageSize: 20,
  sortBy: 'firstName',
  sortDirection: 'asc',
};

export function PsychologistsListPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState<PsychologistQueryDto>(() => ({
    ...initialQuery,
    specialtyId: searchParams.get('specialtyId') ?? undefined,
  }));
  const { data, error, isLoading, reload } = usePsychologists(query);

  function applyFilters(nextQuery: PsychologistQueryDto) {
    setQuery(nextQuery);
  }

  function changePage(page: number) {
    setQuery((current) => ({ ...current, page }));
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1100px] space-y-7">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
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
              Atención profesional
            </p>
            <h1 className="mt-2 font-editorial text-4xl tracking-tight">
              Directorio de psicólogos
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Consulta los perfiles profesionales disponibles en tu empresa.
            </p>
          </div>
        </header>

        <PsychologistFilters
          initialQuery={query}
          onApply={applyFilters}
        />

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl tracking-tight">
              Resultados
            </h2>
            {data && (
              <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
                {data.totalItems}
              </span>
            )}
          </div>
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Cargando psicólogos…
            </p>
          )}
          {error && (
            <div className="space-y-3">
              <PsychologistFeedback>{error}</PsychologistFeedback>
              <button
                className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                onClick={reload}
                type="button"
              >
                Reintentar
              </button>
            </div>
          )}
          {data && !isLoading && (
            <>
              <PsychologistsList psychologists={data.items} />
              <PsychologistsPagination
                onPageChange={changePage}
                page={data}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
