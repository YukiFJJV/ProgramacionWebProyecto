import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FeedbackMessage,
  UsersFilters,
  UsersPagination,
  UsersTable,
} from '../components';
import { useUsers } from '../hooks/useUsers';
import type { UserQueryDto } from '../types/users';

const initialQuery: UserQueryDto = {
  page: 1,
  pageSize: 20,
  sortBy: 'firstName',
  sortDirection: 'asc',
};

export function UsersListPage() {
  const [query, setQuery] = useState<UserQueryDto>(initialQuery);
  const { data, error, isLoading } = useUsers(query);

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
              Administración de empresa
            </p>
            <h1 className="mt-2 font-editorial text-4xl tracking-tight">
              Usuarios
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Consulta y administra los usuarios de tu tenant.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/users/assign-tenant"
            >
              Afiliar a tenant
            </Link>
            <Link
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
              to="/users/register"
            >
              Crear usuario
            </Link>
          </div>
        </header>

        <UsersFilters
          initialQuery={query}
          isLoading={isLoading}
          onApply={setQuery}
        />

        {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando usuarios…
          </p>
        )}
        {data && (
          <>
            <p className="text-sm text-on-surface-variant">
              <span className="font-semibold tabular-nums text-on-surface">{data.totalItems}</span>{' '}
              usuarios encontrados
            </p>
            <UsersTable users={data.items} />
            <UsersPagination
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
