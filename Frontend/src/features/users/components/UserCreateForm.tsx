import { useState } from 'react';
import type { FormEvent } from 'react';
import type { UserCreateRequestDto } from '../types/users';
import { FeedbackMessage } from './FeedbackMessage';
import { UserField } from './UserField';

interface UserCreateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: UserCreateRequestDto) => Promise<void>;
}

const linkTokenPattern = '^psylink\\.[a-z0-9-]{1,53}[a-z0-9]{10}\\.com$';

export function UserCreateForm({
  error,
  isLoading,
  onSubmit,
}: UserCreateFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [linkToken, setLinkToken] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      email: email.trim(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      ...(phoneNumber && { phoneNumber }),
      ...(linkToken.trim() && { linkToken: linkToken.trim() }),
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
        inputProps={{
          autoComplete: 'email',
          required: true,
          type: 'email',
        }}
      />
      <UserField
        id="password"
        label="Contraseña"
        onChange={setPassword}
        value={password}
        helperText="Debe incluir al menos 8 caracteres, una mayúscula, una minúscula y un número."
        inputProps={{
          autoComplete: 'new-password',
          minLength: 8,
          pattern: '(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}',
          required: true,
          title: 'Incluye al menos una mayúscula, una minúscula y un número.',
          type: 'password',
        }}
      />
      <UserField
        id="phoneNumber"
        label="Teléfono (opcional)"
        onChange={setPhoneNumber}
        value={phoneNumber}
        inputProps={{
          autoComplete: 'tel-national',
          inputMode: 'numeric',
          maxLength: 8,
          pattern: '\\d{8}',
          placeholder: '8 dígitos',
          title: 'El teléfono debe contener exactamente 8 dígitos.',
          type: 'tel',
        }}
      />
      <UserField
        id="linkToken"
        label="Código de afiliación (opcional)"
        onChange={setLinkToken}
        value={linkToken}
        helperText="Si recibiste un enlace de registro de una empresa, pega aquí su código."
        inputProps={{
          pattern: linkTokenPattern,
          placeholder: 'psylink.empresa1234567890.com',
          title: 'El código debe tener el formato psylink.empresa1234567890.com.',
        }}
      />

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}

      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
    </form>
  );
}
