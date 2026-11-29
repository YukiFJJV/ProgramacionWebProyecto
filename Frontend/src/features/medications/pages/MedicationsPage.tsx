import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { createMedication } from '../api/medicationsApi';
import {
  MedicationCreateForm,
  MedicationFeedback,
  MedicationFilters,
  MedicationPagination,
  MedicationsList,
} from '../components';
import { useMedicationMutation } from '../hooks/useMedicationMutation';
import { useMedicationCatalogs } from '../hooks/useMedicationCatalogs';
import { useMedications } from '../hooks/useMedications';
import type {
  MedicationCreateRequestDto,
  MedicationQueryDto,
} from '../types/medications';

const initialQuery: MedicationQueryDto = {
  page: 1,
  pageSize: 20,
};

export function MedicationsPage() {
  const { role } = useAuth();
  const catalogs = useMedicationCatalogs(
    role === 'ADMIN' || role === 'SUPER_ADMIN',
  );
  const [query, setQuery] = useState(initialQuery);
  const { data, error, isLoading, reload } = useMedications(query);
  const {
    execute: saveMedication,
    error: createError,
    isLoading: isCreating,
  } = useMedicationMutation(createMedication);

  function changePage(page: number) {
    setQuery((current) => ({ ...current, page }));
  }

  async function handleCreate(
    request: MedicationCreateRequestDto,
  ) {
    const medication = await saveMedication(request);
    if (medication) {
      reload();
    }
    return medication;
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
            Catálogo clínico
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Medicamentos
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            Consulta y filtra el catálogo. La creación está disponible
            únicamente para administradores y Super-Admin.
          </p>
        </header>

        <MedicationFilters catalogs={catalogs} onApply={setQuery} />

        {(role === 'ADMIN' || role === 'SUPER_ADMIN') && (
          <MedicationCreateForm
            catalogs={catalogs}
            error={createError}
            isLoading={isCreating}
            onSubmit={handleCreate}
          />
        )}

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
              Cargando medicamentos…
            </p>
          )}
          {error && (
            <div className="space-y-3">
              <MedicationFeedback>{error}</MedicationFeedback>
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
              <MedicationsList medications={data.items} />
              <MedicationPagination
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
