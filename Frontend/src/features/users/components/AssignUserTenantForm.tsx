import { useState } from 'react';
import type { FormEvent } from 'react';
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
  const [userId, setUserId] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [assignedUser, setAssignedUser] = useState<UserResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAssignedUser(await onSubmit(userId, { tenantId }));
  }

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
      <UserField
        id="tenantId"
        label="ID de empresa (tenant)"
        onChange={setTenantId}
        value={tenantId}
        helperText="El administrador solo puede usar el ID de su propia empresa."
        inputProps={{
          pattern: guidPattern,
          placeholder: 'UUID del tenant',
          required: true,
          title: 'Ingresa un UUID válido de tenant.',
        }}
      />

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {assignedUser && (
        <FeedbackMessage tone="success">
          {`${assignedUser.firstName} ${assignedUser.lastName} quedó afiliado al tenant ${assignedUser.tenantId}.`}
        </FeedbackMessage>
      )}

      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Afiliando…' : 'Afiliar usuario'}
      </button>
    </form>
  );
}
