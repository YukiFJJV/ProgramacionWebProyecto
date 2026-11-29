import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PatientFeedback,
  PatientsFilters,
  PatientsList,
  PatientsPagination,
} from '../components';
import { usePatients } from '../hooks/usePatients';
import type { PatientQueryDto } from '../types/patients';

const initialQuery: PatientQueryDto = {
  page: 1,
  pageSize: 20,
  sortBy: 'firstName',
  sortDirection: 'asc',
};

export function PatientsListPage() {
  const [query, setQuery] = useState(initialQuery);
  const { data, error, isLoading, reload } = usePatients(query);

  function changePage(page: number) {
    setQuery((current) => ({ ...current, page }));
  }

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
            Atención y seguimiento
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Pacientes
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            Consulta los perfiles permitidos para tu cuenta. El acceso clínico
            está limitado por la relación asistencial y el tenant.
          </p>
        </header>

        <PatientsFilters onApply={setQuery} />

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl tracking-tight">Resultados</h2>
            {data && (
              <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
                {data.totalItems}
              </span>
            )}
          </div>
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Cargando pacientes…
            </p>
          )}
          {error && (
            <div className="space-y-3">
              <PatientFeedback>{error}</PatientFeedback>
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
              <PatientsList patients={data.items} />
              <PatientsPagination onPageChange={changePage} page={data} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
