import { Link } from 'react-router-dom';
import {
  DiagnosisStatusesFeedback,
  DiagnosisStatusesList,
} from '../components';
import { useDiagnosisStatuses } from '../hooks/useDiagnosisStatuses';

export function DiagnosisStatusesPage() {
  const { data, error, isLoading, reload } = useDiagnosisStatuses();

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1100px] space-y-7">
        <header>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/session"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            Volver a mi sesión
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Referencia clínica
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Estados de diagnóstico
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            Consulta los estados disponibles y sus identificadores. El catálogo
            es de solo lectura.
          </p>
        </header>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl tracking-tight">
              Estados disponibles
            </h2>
            {data && (
              <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
                {data.length}
              </span>
            )}
          </div>
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Cargando estados…
            </p>
          )}
          {error && (
            <div className="space-y-3">
              <DiagnosisStatusesFeedback>{error}</DiagnosisStatusesFeedback>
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
            <DiagnosisStatusesList statuses={data} />
          )}
        </section>
      </div>
    </main>
  );
}
