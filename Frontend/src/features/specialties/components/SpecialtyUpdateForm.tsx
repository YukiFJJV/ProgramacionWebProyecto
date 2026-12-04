import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  SpecialtyRequestDto,
  SpecialtyResponseDto,
} from '../types/specialties';
import { SpecialtyFeedback } from './SpecialtyFeedback';
import { SpecialtyField } from './SpecialtyField';
import { updateSpecialtySchema } from '../schemas/specialty.schema';

interface SpecialtyUpdateFormProps {
  error: string | null;
  isLoading: boolean;
  onCancel: () => void;
  onSubmit: (
    specialtyId: string,
    request: SpecialtyRequestDto,
  ) => Promise<SpecialtyResponseDto | null>;
  specialty: SpecialtyResponseDto;
}

export function SpecialtyUpdateForm({
  error,
  isLoading,
  onCancel,
  onSubmit,
  specialty,
}: SpecialtyUpdateFormProps) {
  const [specialtyName, setSpecialtyName] = useState(specialty.specialtyName);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setSuccess(false);
    const result = updateSpecialtySchema.safeParse({ specialtyName });
    if (!result.success) {
      setValidationError(
        result.error.flatten().fieldErrors.specialtyName?.[0] ??
        'Revisa el nombre de la especialidad.',
      );
      return;
    }

    setSuccess((await onSubmit(specialty.specialtyId, result.data)) !== null);
  }

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Editar catálogo
          </p>
          <h2 className="mt-2 font-editorial text-2xl tracking-tight">
            Actualizar especialidad
          </h2>
        </div>
        <button
          className="rounded-lg bg-surface-container px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
          onClick={onCancel}
          type="button"
        >
          Cancelar
        </button>
      </div>
      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <SpecialtyField
          id="edit-specialty-name"
          label="Nombre"
          onChange={setSpecialtyName}
          value={specialtyName}
          inputProps={{ required: true }}
        />
        {validationError && (
          <SpecialtyFeedback tone="error">{validationError}</SpecialtyFeedback>
        )}
        {error && <SpecialtyFeedback tone="error">{error}</SpecialtyFeedback>}
        {success && (
          <SpecialtyFeedback tone="success">
            La especialidad se actualizó correctamente.
          </SpecialtyFeedback>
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
