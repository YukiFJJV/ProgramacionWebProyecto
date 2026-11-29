import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { TenantField } from './TenantField';

const linkTokenPattern = 'psylink\\.[a-z0-9-]{1,53}[a-z0-9]{10}\\.com';

export function TenantRegistrationLinkLookupForm() {
  const [linkToken, setLinkToken] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(`/tenants/registration-links/${encodeURIComponent(linkToken.trim())}`);
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <TenantField
        id="linkToken"
        label="Código de registro"
        onChange={setLinkToken}
        value={linkToken}
        helperText="El formato del código se valida antes de consultar el servidor."
        inputProps={{
          maxLength: 75,
          pattern: linkTokenPattern,
          placeholder: 'psylink.empresa1234567890.com',
          required: true,
          title: 'Ingresa psylink, un nombre, 10 caracteres alfanuméricos y .com.',
        }}
      />
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container"
        type="submit"
      >
        Consultar código
      </button>
    </form>
  );
}
