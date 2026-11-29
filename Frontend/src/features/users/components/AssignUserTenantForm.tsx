import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { useActiveTenants } from '../../tenants/hooks/useActiveTenants';
import type {
  AssignUserTenantRequestDto,
  UserResponseDto,
} from '../types/users';
import { FeedbackMessage } from './FeedbackMessage';
import { UserField } from './UserField';

interface AssignUserTenantFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    userId: string,
    request: AssignUserTenantRequestDto,
  ) => Promise<UserResponseDto | null>;
}

const guidPattern = '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}';

export function AssignUserTenantForm({
  error,
  isLoading,
  onSubmit,
}: AssignUserTenantFormProps) {
  const [searchParams] = useSearchParams();
  const { role, user } = useAuth();
  const isAdmin = role === 'ADMIN';
  const tenants = useActiveTenants(isAdmin || role === 'SUPER_ADMIN');
  const [userId, setUserId] = useState(searchParams.get('userId') ?? '');
  const [tenantId, setTenantId] = useState(
    isAdmin ? user?.tenantId ?? '' : '',
  );
  const [assignedUser, setAssignedUser] = useState<UserResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAssignedUser(await onSubmit(userId.trim(), { tenantId }));
  }

  const assignedTenantName = tenants.data?.find(
    (tenant) => tenant.tenantId === assignedUser?.tenantId,
  )?.name;

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <UserField
        id="userId"
        label="ID de usuario"
        onChange={setUserId}
        value={userId}
        inputProps={{
          pattern: guidPattern,
          placeholder: 'UUID del usuario',
          required: true,
          title: 'Ingresa un UUID válido de usuario.',
        }}
      />
      <label
        className="grid gap-2 text-sm font-medium text-on-surface"
        htmlFor="tenantId"
      >
        Empresa de destino
        <select
          className="rounded-lg bg-surface-container-low px-4 py-3 text-sm focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-70"
          disabled={
            tenants.isLoading ||
            !tenants.data ||
            (isAdmin && tenants.data.length === 0)
          }
          id="tenantId"
          onChange={(event) => setTenantId(event.target.value)}
          required
          value={tenantId}
        >
          <option value="" disabled>
            {tenants.isLoading
              ? 'Cargando empresas…'
              : 'Selecciona una empresa'}
          </option>
          {tenants.data?.map((tenant) => (
            <option key={tenant.tenantId} value={tenant.tenantId}>
              {tenant.name}
            </option>
          ))}
        </select>
        <span className="text-xs font-normal text-on-surface-variant">
          {isAdmin
            ? 'La asignación se limita a tu empresa.'
            : 'Puedes asignar a cualquier empresa activa.'}
        </span>
      </label>

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {tenants.error && (
        <FeedbackMessage tone="error">{tenants.error}</FeedbackMessage>
      )}
      {assignedUser && (
        <FeedbackMessage tone="success">
          {`${assignedUser.firstName} ${assignedUser.lastName} quedó afiliado a ${assignedTenantName ?? 'la empresa seleccionada'}.`}
        </FeedbackMessage>
      )}

      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={
          isLoading ||
          tenants.isLoading ||
          !tenants.data?.length ||
          Boolean(tenants.error)
        }
        type="submit"
      >
        {isLoading ? 'Afiliando…' : 'Afiliar usuario'}
      </button>
    </form>
  );
}
