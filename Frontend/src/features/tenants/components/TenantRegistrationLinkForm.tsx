import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  TenantRegistrationLinkRequestDto,
  TenantRegistrationLinkResponseDto,
} from '../types/tenants';
import { TenantFeedback } from './TenantFeedback';
import { TenantField } from './TenantField';
import { TenantRegistrationLinkResult } from './TenantRegistrationLinkResult';
import { tenantRegistrationLinkSchema } from '../schemas/tenant.schema';

interface TenantRegistrationLinkFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: TenantRegistrationLinkRequestDto,
  ) => Promise<TenantRegistrationLinkResponseDto | null>;
}

function toLocalDateTimeValue(value: Date): string {
  const localTime = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return localTime.toISOString().slice(0, 16);
}

export function TenantRegistrationLinkForm({
  error,
  isLoading,
  onSubmit,
}: TenantRegistrationLinkFormProps) {
  const [validFrom, setValidFrom] = useState(() =>
    toLocalDateTimeValue(new Date()),
  );
  const [validTo, setValidTo] = useState(() => {
    const defaultEnd = new Date();
    defaultEnd.setDate(defaultEnd.getDate() + 30);
    return toLocalDateTimeValue(defaultEnd);
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [generatedLink, setGeneratedLink] =
    useState<TenantRegistrationLinkResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneratedLink(null);
    setValidationError(null);
    const result = tenantRegistrationLinkSchema.safeParse({
      validFrom,
      validTo,
    });
    if (!result.success) {
      setValidationError(
        result.error.flatten().fieldErrors.validTo?.[0] ??
        'Revisa las fechas del enlace.',
      );
      return;
    }

    setGeneratedLink(
      await onSubmit({
        validFrom: new Date(result.data.validFrom).toISOString(),
        validTo: new Date(result.data.validTo).toISOString(),
      }),
    );
  }

  if (generatedLink) {
    return (
      <div className="space-y-4">
        <TenantRegistrationLinkResult link={generatedLink} />
        <button
          className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
          onClick={() => setGeneratedLink(null)}
          type="button"
        >
          Generar otro código
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <h2 className="font-editorial text-2xl tracking-tight">Enlace de registro</h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-on-surface-variant">
        Generar un enlace reemplaza el token anterior. El administrador solo puede hacerlo para su propia empresa.
      </p>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <TenantField
          id="validFrom"
          label="Vigente desde"
          onChange={setValidFrom}
          value={validFrom}
          inputProps={{ required: true, type: 'datetime-local' }}
        />
        <TenantField
          id="validTo"
          label="Vigente hasta"
          onChange={setValidTo}
          value={validTo}
          inputProps={{
            min: validFrom,
            required: true,
            type: 'datetime-local',
          }}
        />
        {validationError && (
          <TenantFeedback tone="error">{validationError}</TenantFeedback>
        )}
        {error && <TenantFeedback tone="error">{error}</TenantFeedback>}
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Generando…' : 'Generar enlace'}
        </button>
      </form>
    </section>
  );
}
