import { useState, type FormEvent } from 'react';
import { useAuth } from '../../../shared/auth/AuthContext';
import type {
  DiagnosisDetailResponseDto,
  DiagnosisRequestDto,
} from '../types/diagnoses';
import { DiagnosisFeedback } from './DiagnosisFeedback';
import { diagnosisCreateSchema } from '../schemas/diagnosis.schema';

interface DiagnosisCreateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: DiagnosisRequestDto,
  ) => Promise<DiagnosisDetailResponseDto | null>;
}

export function DiagnosisCreateForm({
  error,
  isLoading,
  onSubmit,
}: DiagnosisCreateFormProps) {
  const { role } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [createdDiagnosis, setCreatedDiagnosis] =
    useState<DiagnosisDetailResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setCreatedDiagnosis(null);
    const result = diagnosisCreateSchema.safeParse({
      name,
      description,
    });
    if (!result.success) {
      setFormError(
        result.error.flatten().fieldErrors.name?.[0] ??
        'Revisa los datos del diagnóstico.',
      );
      return;
    }

    const diagnosis = await onSubmit({
      name: result.data.name,
      description: result.data.description || null,
    });
    if (diagnosis) {
      setCreatedDiagnosis(diagnosis);
      setName('');
      setDescription('');
    }
  }

  return (
    <section className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Solo administradores
        </p>
        <h2 className="mt-2 font-editorial text-2xl tracking-tight text-on-surface">
          Crear diagnóstico
        </h2>
      </div>
      {(error || formError) && (
        <DiagnosisFeedback>{formError ?? error ?? ''}</DiagnosisFeedback>
      )}
      {createdDiagnosis && (
        <DiagnosisFeedback tone="success">
          {role === 'SUPER_ADMIN'
            ? `Se creó “${createdDiagnosis.name}” (ID: ${createdDiagnosis.diagnosisId}).`
            : `Se creó “${createdDiagnosis.name}”.`}
        </DiagnosisFeedback>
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
          Descripción (opcional)
          <textarea
            className="min-h-24 rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setDescription(event.target.value)}
            value={description}
          />
        </label>
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60 sm:col-span-2"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Creando…' : 'Crear diagnóstico'}
        </button>
      </form>
    </section>
  );
}
