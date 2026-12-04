import { useState, type FormEvent } from 'react';
import type {
  DiagnosisDetailResponseDto,
  DiagnosisRequestDto,
} from '../types/diagnoses';
import { DiagnosisFeedback } from './DiagnosisFeedback';
import { diagnosisUpdateSchema } from '../schemas/diagnosis.schema';

interface DiagnosisUpdateFormProps {
  diagnosis: DiagnosisDetailResponseDto;
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: DiagnosisRequestDto,
  ) => Promise<DiagnosisDetailResponseDto | null>;
}

export function DiagnosisUpdateForm({
  diagnosis,
  error,
  isLoading,
  onSubmit,
}: DiagnosisUpdateFormProps) {
  const [name, setName] = useState(diagnosis.name);
  const [description, setDescription] = useState(diagnosis.description ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccess(false);
    const result = diagnosisUpdateSchema.safeParse({ name, description });
    if (!result.success) {
      setFormError(
        result.error.flatten().fieldErrors.name?.[0] ??
        'Revisa los datos del diagnóstico.',
      );
      return;
    }

    const updated = await onSubmit({
      name: result.data.name,
      description: result.data.description,
    });
    if (updated) {
      setSuccess(true);
    }
  }

  return (
    <form
      className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="font-editorial text-2xl tracking-tight text-on-surface">
          Actualizar diagnóstico
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          Deja la descripción vacía para limpiarla.
        </p>
      </div>
      {(error || formError) && (
        <DiagnosisFeedback>{formError ?? error ?? ''}</DiagnosisFeedback>
      )}
      {success && (
        <DiagnosisFeedback tone="success">
          El diagnóstico se actualizó correctamente.
        </DiagnosisFeedback>
      )}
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
        Descripción
        <textarea
          className="min-h-28 rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setDescription(event.target.value)}
          value={description}
        />
      </label>
      <button
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Guardando…' : 'Guardar cambios'}
      </button>
    </form>
  );
}
