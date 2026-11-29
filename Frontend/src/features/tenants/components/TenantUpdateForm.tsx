import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  TenantResponseDto,
  TenantUpdateRequestDto,
} from '../types/tenants';
import { TenantFeedback } from './TenantFeedback';
import { TenantField } from './TenantField';

interface TenantUpdateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: TenantUpdateRequestDto) => Promise<TenantResponseDto | null>;
  tenant: TenantResponseDto;
}

export function TenantUpdateForm({
  error,
  isLoading,
  onSubmit,
  tenant,
}: TenantUpdateFormProps) {
  const [name, setName] = useState(tenant.name);
  const [email, setEmail] = useState(tenant.email ?? '');
  const [rtn, setRtn] = useState(tenant.rtn ?? '');
  const [phoneNumber, setPhoneNumber] = useState(tenant.phone?.phoneNumber ?? '');
  const [active, setActive] = useState(tenant.active);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(false);
    const request: TenantUpdateRequestDto = {
      name: name.trim(),
      active,
      ...(email.trim() && { email: email.trim() }),
      ...(rtn.trim() && { rtn: rtn.trim() }),
      ...(phoneNumber.trim() && { phoneNumber: phoneNumber.trim() }),
    };
    setSuccess((await onSubmit(request)) !== null);
  }

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <h2 className="font-editorial text-2xl tracking-tight">Actualizar empresa</h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        Los campos de contacto vacíos se conservan; el controlador no ofrece una operación para borrarlos.
      </p>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <TenantField
          id="edit-name"
          label="Nombre"
          onChange={setName}
          value={name}
          inputProps={{ maxLength: 100, required: true }}
        />
        <TenantField
          id="edit-email"
          label="Correo de contacto"
          onChange={setEmail}
          value={email}
          inputProps={{ autoComplete: 'email', type: 'email' }}
        />
        <TenantField
          id="edit-rtn"
          label="RTN"
          onChange={setRtn}
          value={rtn}
        />
        <TenantField
          id="edit-phone"
          label="Teléfono"
          onChange={setPhoneNumber}
          value={phoneNumber}
          inputProps={{
            inputMode: 'numeric',
            maxLength: 8,
            pattern: '\\d{8}',
            placeholder: '8 dígitos',
            title: 'El teléfono debe contener exactamente 8 dígitos.',
            type: 'tel',
          }}
        />
        <label className="block text-sm font-semibold text-on-surface" htmlFor="edit-active">
          Estado de la empresa
          <select
            className="mt-2 w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
            id="edit-active"
            onChange={(event) => setActive(event.target.value === 'true')}
            value={String(active)}
          >
            <option value="true">Activa</option>
            <option value="false">Inactiva</option>
          </select>
        </label>
        {error && <TenantFeedback tone="error">{error}</TenantFeedback>}
        {success && (
          <TenantFeedback tone="success">
            Los cambios se guardaron correctamente.
          </TenantFeedback>
        )}
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </section>
  );
}
