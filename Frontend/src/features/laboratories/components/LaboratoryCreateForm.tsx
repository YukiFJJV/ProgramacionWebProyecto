import { useState, type FormEvent } from 'react';
import type {
  CreateLaboratoryRequestDto,
  LaboratoryResponseDto,
} from '../types/laboratories';
import { LaboratoryFeedback } from './LaboratoryFeedback';
import { laboratoryCreateSchema } from '../schemas/laboratory.schema';

interface LaboratoryCreateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: CreateLaboratoryRequestDto,
  ) => Promise<LaboratoryResponseDto | null>;
}

export function LaboratoryCreateForm({
  error,
  isLoading,
  onSubmit,
}: LaboratoryCreateFormProps) {
  const [name, setName] = useState('');
  const [phoneId, setPhoneId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setCreated(false);
    const result = laboratoryCreateSchema.safeParse({ name, phoneId });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setFormError(
        fieldErrors.name?.[0] ??
        fieldErrors.phoneId?.[0] ??
        'Revisa los datos del laboratorio.',
      );
      return;
    }

    const laboratory = await onSubmit({
      name: result.data.name,
      phoneId: result.data.phoneId,
    });

    if (laboratory) {
      setName('');
      setPhoneId('');
      setCreated(true);
    }
  }

  return (
    <section className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Administración
        </p>
        <h2 className="mt-2 font-editorial text-2xl tracking-tight text-on-surface">
          Registrar laboratorio
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          Puedes asociar un teléfono existente ingresando su ID. Déjalo vacío
          para crear el laboratorio sin teléfono.
        </p>
      </div>
      {(error || formError) && (
        <LaboratoryFeedback>{formError ?? error ?? ''}</LaboratoryFeedback>
      )}
      {created && (
        <LaboratoryFeedback tone="success">
          El laboratorio se registró correctamente.
        </LaboratoryFeedback>
      )}
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Nombre
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          ID del teléfono (opcional)
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setPhoneId(event.target.value)}
            placeholder="GUID"
            value={phoneId}
          />
        </label>
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60 sm:col-span-2"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Registrando…' : 'Registrar laboratorio'}
        </button>
      </form>
    </section>
  );
}
