import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  TenantCreateRequestDto,
  TenantResponseDto,
} from '../types/tenants';
import { TenantFeedback } from './TenantFeedback';
import { TenantField } from './TenantField';
import { TenantSummary } from './TenantSummary';

interface TenantCreateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: TenantCreateRequestDto) => Promise<TenantResponseDto | null>;
}

export function TenantCreateForm({
  error,
  isLoading,
  onSubmit,
}: TenantCreateFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rtn, setRtn] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [createdTenant, setCreatedTenant] = useState<TenantResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request: TenantCreateRequestDto = {
      name: name.trim(),
      ...(email.trim() && { email: email.trim() }),
      ...(rtn.trim() && { rtn: rtn.trim() }),
      ...(phoneNumber.trim() && { phoneNumber: phoneNumber.trim() }),
    };
    setCreatedTenant(await onSubmit(request));
  }

  if (createdTenant) {
    return (
      <div className="space-y-5">
        <TenantFeedback tone="success">
          La empresa se registró correctamente. Guarda su ID y su código de registro.
        </TenantFeedback>
        <TenantSummary tenant={createdTenant} />
      </div>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <TenantField
        id="name"
        label="Nombre de la empresa"
        onChange={setName}
        value={name}
        inputProps={{
          autoComplete: 'organization',
          maxLength: 100,
          required: true,
        }}
      />
      <TenantField
        id="email"
        label="Correo de contacto (opcional)"
        onChange={setEmail}
        value={email}
        inputProps={{
          autoComplete: 'email',
          type: 'email',
        }}
      />
      <TenantField
        id="rtn"
        label="RTN (opcional)"
        onChange={setRtn}
        value={rtn}
      />
      <TenantField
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
      {error && <TenantFeedback tone="error">{error}</TenantFeedback>}
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Registrando…' : 'Registrar empresa'}
      </button>
    </form>
  );
}
