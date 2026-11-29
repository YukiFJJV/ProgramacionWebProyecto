import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  SpecialtyRequestDto,
  SpecialtyResponseDto,
} from '../types/specialties';
import { SpecialtyFeedback } from './SpecialtyFeedback';
import { SpecialtyField } from './SpecialtyField';

interface SpecialtyCreateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: SpecialtyRequestDto) => Promise<SpecialtyResponseDto | null>;
}

export function SpecialtyCreateForm({
  error,
  isLoading,
  onSubmit,
}: SpecialtyCreateFormProps) {
  const [specialtyName, setSpecialtyName] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [createdName, setCreatedName] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setCreatedName(null);
    const request = { specialtyName: specialtyName.trim() };

    if (!request.specialtyName) {
      setValidationError('Escribe el nombre de la especialidad.');
      return;
    }

    const result = await onSubmit(request);
    if (result) {
      setCreatedName(result.specialtyName);
      setSpecialtyName('');
    }
  }

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
      <h2 className="font-editorial text-2xl tracking-tight">Agregar especialidad</h2>
      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <SpecialtyField
          id="new-specialty-name"
          label="Nombre"
          onChange={setSpecialtyName}
          value={specialtyName}
          inputProps={{ required: true }}
        />
        {validationError && (
          <SpecialtyFeedback tone="error">{validationError}</SpecialtyFeedback>
        )}
        {error && <SpecialtyFeedback tone="error">{error}</SpecialtyFeedback>}
        {createdName && (
          <SpecialtyFeedback tone="success">
            {`Se agregó “${createdName}” al catálogo.`}
          </SpecialtyFeedback>
        )}
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Guardando…' : 'Agregar especialidad'}
        </button>
      </form>
    </section>
  );
}
