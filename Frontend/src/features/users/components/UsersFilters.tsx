import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  SortDirection,
  UserQueryDto,
  UserSortField,
} from '../types/users';
import { useRoles } from '../../roles/hooks/useRoles';
import { FeedbackMessage } from './FeedbackMessage';
import { UserField } from './UserField';

interface UsersFiltersProps {
  initialQuery: UserQueryDto;
  isLoading: boolean;
  onApply: (query: UserQueryDto) => void;
}

function isUserSortField(value: string): value is UserSortField {
  return ['firstName', 'lastName', 'email', 'role'].includes(value);
}

function isSortDirection(value: string): value is SortDirection {
  return value === 'asc' || value === 'desc';
}

export function UsersFilters({
  initialQuery,
  isLoading,
  onApply,
}: UsersFiltersProps) {
  const [search, setSearch] = useState(initialQuery.search ?? '');
  const [roleId, setRoleId] = useState(initialQuery.roleId ?? '');
  const [sortBy, setSortBy] = useState<UserSortField>(initialQuery.sortBy);
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    initialQuery.sortDirection,
  );
  const [pageSize, setPageSize] = useState(initialQuery.pageSize);
  const roles = useRoles();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({
      page: 1,
      pageSize,
      sortBy,
      sortDirection,
      ...(search.trim() && { search: search.trim() }),
      ...(roleId.trim() && { roleId: roleId.trim() }),
    });
  }

  return (
    <form
      className="grid gap-4 rounded-xl bg-surface-container-low p-5 md:grid-cols-2 xl:grid-cols-5"
      onSubmit={handleSubmit}
    >
      <UserField
        id="search"
        label="Buscar usuarios"
        onChange={setSearch}
        value={search}
        inputProps={{
          maxLength: 200,
          placeholder: 'Nombre o correo',
          type: 'search',
        }}
      />
      <label className="text-sm font-semibold text-on-surface" htmlFor="roleId">
        Rol
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm font-normal text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          disabled={roles.isLoading || !roles.data}
          id="roleId"
          onChange={(event) => setRoleId(event.target.value)}
          value={roleId}
        >
          <option value="">Todos los roles</option>
          {roles.data?.map((role) => (
            <option key={role.roleId} value={role.roleId}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-semibold text-on-surface" htmlFor="sortBy">
        Ordenar por
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm font-normal text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
          id="sortBy"
          onChange={(event) => {
            if (isUserSortField(event.target.value)) {
              setSortBy(event.target.value);
            }
          }}
          value={sortBy}
        >
          <option value="firstName">Nombre</option>
          <option value="lastName">Apellido</option>
          <option value="email">Correo</option>
          <option value="role">Rol</option>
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
      {roles.error && (
        <div className="md:col-span-2 xl:col-span-5">
          <FeedbackMessage tone="error">{roles.error}</FeedbackMessage>
        </div>
      )}
    </form>
  );
}
