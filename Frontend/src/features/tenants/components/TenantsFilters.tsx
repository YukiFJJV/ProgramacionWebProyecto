import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../../../shared/auth/AuthContext';
import type {
  SortDirection,
  TenantQueryDto,
  TenantSortField,
} from '../types/tenants';
import { TenantField } from './TenantField';

interface TenantsFiltersProps {
  initialQuery: TenantQueryDto;
  isLoading: boolean;
  onApply: (query: TenantQueryDto) => void;
}

function isTenantSortField(value: string): value is TenantSortField {
  return ['name', 'email', 'rtn', 'active', 'tenantId'].includes(value);
}

function isSortDirection(value: string): value is SortDirection {
  return value === 'asc' || value === 'desc';
}

export function TenantsFilters({
  initialQuery,
  isLoading,
  onApply,
}: TenantsFiltersProps) {
  const { role } = useAuth();
  const [search, setSearch] = useState(initialQuery.search ?? '');
  const [activeFilter, setActiveFilter] = useState(
    initialQuery.active === undefined ? '' : String(initialQuery.active),
  );
  const [sortBy, setSortBy] = useState<TenantSortField>(initialQuery.sortBy);
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    initialQuery.sortDirection,
  );
  const [pageSize, setPageSize] = useState(initialQuery.pageSize);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({
      page: 1,
      pageSize,
      sortBy,
      sortDirection,
      ...(search.trim() && { search: search.trim() }),
      ...(activeFilter !== '' && { active: activeFilter === 'true' }),
    });
  }

  return (
    <form
      className="grid gap-4 rounded-xl bg-surface-container-low p-5 md:grid-cols-2 xl:grid-cols-5"
      onSubmit={handleSubmit}
    >
      <TenantField
        id="search"
        label="Buscar empresas"
        onChange={setSearch}
        value={search}
        inputProps={{
          maxLength: 200,
          placeholder: 'Nombre, correo o RTN',
          type: 'search',
        }}
      />
      <label className="text-sm font-semibold text-on-surface" htmlFor="active">
        Estado
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm font-normal text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          id="active"
          onChange={(event) => setActiveFilter(event.target.value)}
          value={activeFilter}
        >
          <option value="">Todas</option>
          <option value="true">Activas</option>
          <option value="false">Inactivas</option>
        </select>
      </label>
      <label className="text-sm font-semibold text-on-surface" htmlFor="sortBy">
        Ordenar por
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm font-normal text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          id="sortBy"
          onChange={(event) => {
            if (isTenantSortField(event.target.value)) {
              setSortBy(event.target.value);
            }
          }}
          value={sortBy}
        >
          <option value="name">Nombre</option>
          <option value="email">Correo</option>
          <option value="rtn">RTN</option>
          <option value="active">Estado</option>
          {role === 'SUPER_ADMIN' && (
            <option value="tenantId">ID del tenant</option>
          )}
        </select>
      </label>
      <label className="text-sm font-semibold text-on-surface" htmlFor="sortDirection">
        Dirección
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm font-normal text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          id="sortDirection"
          onChange={(event) => {
            if (isSortDirection(event.target.value)) {
              setSortDirection(event.target.value);
            }
          }}
          value={sortDirection}
        >
          <option value="asc">Ascendente</option>
          <option value="desc">Descendente</option>
        </select>
      </label>
      <div className="flex items-end gap-3">
        <label className="min-w-0 flex-1 text-sm font-semibold text-on-surface" htmlFor="pageSize">
          Resultados
          <select
            className="mt-2 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm font-normal text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
            id="pageSize"
            onChange={(event) => setPageSize(Number(event.target.value))}
            value={pageSize}
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <button
          className="rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          Filtrar
        </button>
      </div>
    </form>
  );
}
