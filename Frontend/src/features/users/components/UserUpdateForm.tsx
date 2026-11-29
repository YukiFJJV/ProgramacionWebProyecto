import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  UserResponseDto,
  UserUpdateRequestDto,
} from '../types/users';
import { FeedbackMessage } from './FeedbackMessage';
import { UserField } from './UserField';

interface UserUpdateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: UserUpdateRequestDto) => Promise<void>;
  success: boolean;
  user: UserResponseDto;
}

const guidPattern = '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}';

export function UserUpdateForm({
  error,
  isLoading,
  onSubmit,
  success,
  user,
}: UserUpdateFormProps) {
  const [email, setEmail] = useState(user.email);
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [phoneNumber, setPhoneNumber] = useState(user.phone?.phoneNumber ?? '');
  const [roleId, setRoleId] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [active, setActive] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      email: email.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      ...(phoneNumber && { phoneNumber }),
      ...(roleId && { roleId }),
      ...(roleId && birthDate && { birthDate }),
      ...(active && { active: active === 'true' }),
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <UserField
          id="firstName"
          label="Nombre"
          onChange={setFirstName}
          value={firstName}
          inputProps={{ autoComplete: 'given-name', required: true }}
        />
        <UserField
          id="lastName"
          label="Apellido"
          onChange={setLastName}
          value={lastName}
          inputProps={{ autoComplete: 'family-name', required: true }}
        />
      </div>
      <UserField
        id="email"
        label="Correo electrónico"
        onChange={setEmail}
        value={email}
        inputProps={{ autoComplete: 'email', required: true, type: 'email' }}
      />
      <UserField
        id="phoneNumber"
        label="Teléfono principal"
        onChange={setPhoneNumber}
        value={phoneNumber}
        helperText="Debe contener exactamente 8 dígitos. Déjalo vacío si no deseas cambiarlo."
        inputProps={{
          inputMode: 'numeric',
          maxLength: 8,
          pattern: '\\d{8}',
          placeholder: '8 dígitos',
          title: 'El teléfono debe contener exactamente 8 dígitos.',
          type: 'tel',
        }}
      />
      <UserField
        id="roleId"
        label="Nuevo ID de rol (opcional)"
        onChange={setRoleId}
        value={roleId}
        helperText="Déjalo vacío para conservar el rol actual. No se consulta el catálogo de roles en este módulo."
        inputProps={{
          pattern: guidPattern,
          placeholder: 'UUID del rol',
          title: 'Ingresa un UUID válido de rol.',
        }}
      />
      <UserField
        id="birthDate"
        label="Fecha de nacimiento (si el nuevo rol es PATIENT)"
        onChange={setBirthDate}
        value={birthDate}
        helperText="Solo se envía al cambiar el rol; el servidor la requiere si crea un perfil de paciente."
        inputProps={{
          disabled: !roleId,
          max: new Date().toISOString().slice(0, 10),
          type: 'date',
        }}
      />
      <label className="block text-sm font-semibold text-on-surface" htmlFor="active">
        Cambiar acceso (opcional)
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
          id="active"
          onChange={(event) => setActive(event.target.value)}
          value={active}
        >
          <option value="">Sin cambios</option>
          <option value="true">Habilitar acceso</option>
          <option value="false">Deshabilitar acceso</option>
        </select>
      </label>

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {success && (
        <FeedbackMessage tone="success">Los cambios del usuario se guardaron.</FeedbackMessage>
      )}

      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Guardando…' : 'Guardar cambios'}
      </button>
    </form>
  );
}
