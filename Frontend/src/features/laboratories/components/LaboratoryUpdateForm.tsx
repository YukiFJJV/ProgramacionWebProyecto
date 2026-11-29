import { useState, type FormEvent } from 'react';
import type {
  LaboratoryResponseDto,
  UpdateLaboratoryRequestDto,
} from '../types/laboratories';
import { LaboratoryFeedback } from './LaboratoryFeedback';

interface LaboratoryUpdateFormProps {
  error: string | null;
  isLoading: boolean;
  laboratory: LaboratoryResponseDto;
  onCancel: () => void;
  onSubmit: (
    laboratoryId: string,
    request: UpdateLaboratoryRequestDto,
  ) => Promise<LaboratoryResponseDto | null>;
}

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function LaboratoryUpdateForm({
  error,
  isLoading,
  laboratory,
  onCancel,
  onSubmit,
}: LaboratoryUpdateFormProps) {
  const [name, setName] = useState(laboratory.name);
  const [phoneId, setPhoneId] = useState(laboratory.phone?.phoneId ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!name.trim()) {
      setFormError('El nombre del laboratorio es obligatorio.');
      return;
    }

    const trimmedPhoneId = phoneId.trim();

    if (trimmedPhoneId && !guidPattern.test(trimmedPhoneId)) {
      setFormError('El ID del teléfono debe ser un GUID válido.');
      return;
    }

    const request: UpdateLaboratoryRequestDto = {
      name: name.trim(),
      phoneId: trimmedPhoneId || null,
    };
    const updated = await onSubmit(laboratory.laboratoryId, request);
    if (updated) {
      onCancel();
    }
  }

  return (
    <form className="space-y-4 rounded-lg bg-surface-container-low p-4" onSubmit={handleSubmit}>
      {(error || formError) && (
        <LaboratoryFeedback>{formError ?? error ?? ''}</LaboratoryFeedback>
      )}
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Nombre
        <input
          className="rounded-lg bg-surface-container-lowest px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        ID del teléfono (opcional)
        <input
          className="rounded-lg bg-surface-container-lowest px-4 py-3 font-mono text-sm placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setPhoneId(event.target.value)}
          placeholder="GUID; vacío para quitar la asociación"
          value={phoneId}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Guardando…' : 'Guardar cambios'}
        </button>
        <button
          className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
          onClick={onCancel}
          type="button"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
