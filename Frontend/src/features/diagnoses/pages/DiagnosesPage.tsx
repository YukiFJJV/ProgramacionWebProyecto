import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { createDiagnosis } from '../api/diagnosesApi';
import {
  DiagnosesFilters,
  DiagnosesList,
  DiagnosesPagination,
  DiagnosisCreateForm,
  DiagnosisFeedback,
} from '../components';
import { useDiagnosisMutation } from '../hooks/useDiagnosisMutation';
import { useDiagnoses } from '../hooks/useDiagnoses';
import type {
  DiagnosisQueryDto,
  DiagnosisRequestDto,
} from '../types/diagnoses';

const initialQuery: DiagnosisQueryDto = {
  page: 1,
  pageSize: 20,
  sortDirection: 'asc',
};

export function DiagnosesPage() {
  const { role } = useAuth();
  const [query, setQuery] = useState(initialQuery);
  const { data, error, isLoading, reload } = useDiagnoses(query);
  const {
    execute: saveDiagnosis,
    error: createError,
    isLoading: isCreating,
  } = useDiagnosisMutation(createDiagnosis);

  function changePage(page: number) {
    setQuery((current) => ({ ...current, page }));
  }

  async function handleCreate(request: DiagnosisRequestDto) {
    const diagnosis = await saveDiagnosis(request);
    if (diagnosis) {
      reload();
    }
    return diagnosis;
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1100px] space-y-7">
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
            Catálogo clínico
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Diagnósticos
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            Consulta diagnósticos activos del catálogo. La administración del
            catálogo está reservada a administradores.
          </p>
        </header>

        <DiagnosesFilters onApply={setQuery} />

        {(role === 'ADMIN' || role === 'SUPER_ADMIN') && (
          <DiagnosisCreateForm
            error={createError}
            isLoading={isCreating}
            onSubmit={handleCreate}
          />
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl tracking-tight">
              Diagnósticos activos
            </h2>
            {data && (
              <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
                {data.totalItems}
              </span>
            )}
          </div>
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Cargando diagnósticos…
            </p>
          )}
          {error && (
            <div className="space-y-3">
              <DiagnosisFeedback>{error}</DiagnosisFeedback>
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
              <DiagnosesList diagnoses={data.items} />
              <DiagnosesPagination onPageChange={changePage} page={data} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
