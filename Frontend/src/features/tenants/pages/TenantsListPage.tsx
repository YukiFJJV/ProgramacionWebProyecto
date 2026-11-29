import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TenantFeedback,
  TenantPagination,
  TenantsFilters,
  TenantsTable,
} from '../components';
import { useTenants } from '../hooks/useTenants';
import type { TenantQueryDto } from '../types/tenants';

const initialQuery: TenantQueryDto = {
  page: 1,
  pageSize: 20,
  sortBy: 'name',
  sortDirection: 'asc',
};

export function TenantsListPage() {
  const [query, setQuery] = useState<TenantQueryDto>(initialQuery);
  const { data, error, isLoading } = useTenants(query);

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1240px] space-y-7">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Link className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/session">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              Volver a mi sesión
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Administración de empresas
            </p>
            <h1 className="mt-2 font-editorial text-4xl tracking-tight">Empresas</h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Consulta y administra los tenants disponibles para tu rol.
            </p>
          </div>
          <Link
            className="rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
            to="/tenants/create"
          >
            Registrar empresa
          </Link>
        </header>

        <TenantsFilters
          initialQuery={query}
          isLoading={isLoading}
          onApply={setQuery}
        />
        {error && <TenantFeedback tone="error">{error}</TenantFeedback>}
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando empresas…
          </p>
        )}
        {data && (
          <>
            <p className="text-sm text-on-surface-variant">
              <span className="font-semibold tabular-nums text-on-surface">
                {data.totalItems}
              </span>{' '}
              empresas encontradas
            </p>
            <TenantsTable tenants={data.items} />
            <TenantPagination
              hasNext={data.hasNext}
              hasPrevious={data.hasPrevious}
              onPageChange={(page) =>
                setQuery((current) => ({ ...current, page }))
              }
              page={data.page}
              totalPages={data.totalPages}
            />
          </>
        )}
      </div>
    </main>
  );
}
