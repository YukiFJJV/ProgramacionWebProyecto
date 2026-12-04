import { useState, type FormEvent } from 'react';
import type {
  MedicationCreateRequestDto,
  MedicationResponseDto,
} from '../types/medications';
import type { MedicationCatalogs } from '../hooks/useMedicationCatalogs';
import { MedicationCard } from './MedicationCard';
import { MedicationFeedback } from './MedicationFeedback';
import { medicationCreateSchema } from '../schemas/medication.schema';

interface MedicationCreateFormProps {
  catalogs: MedicationCatalogs;
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: MedicationCreateRequestDto,
  ) => Promise<MedicationResponseDto | null>;
}

export function MedicationCreateForm({
  catalogs,
  error,
  isLoading,
  onSubmit,
}: MedicationCreateFormProps) {
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [presentation, setPresentation] = useState('');
  const [laboratoryId, setLaboratoryId] = useState('');
  const [ingredientIds, setIngredientIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdMedication, setCreatedMedication] =
    useState<MedicationResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setCreatedMedication(null);

    const result = medicationCreateSchema.safeParse({
      name,
      content,
      presentation,
    });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setFormError(
        fieldErrors.name?.[0] ??
        fieldErrors.content?.[0] ??
        fieldErrors.presentation?.[0] ??
        'Revisa los datos del medicamento.',
      );
      return;
    }

    const medication = await onSubmit({
      laboratoryId: laboratoryId || null,
      name: result.data.name,
      content: result.data.content,
      presentation: result.data.presentation,
      ingredientIds,
    });
    if (medication) {
      setCreatedMedication(medication);
      setName('');
      setContent('');
      setPresentation('');
      setLaboratoryId('');
      setIngredientIds([]);
    }
  }

  return (
    <section className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Solo administradores
        </p>
        <h2 className="mt-2 font-editorial text-2xl tracking-tight text-on-surface">
          Registrar medicamento
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          Elige las asociaciones desde los catálogos registrados.
        </p>
      </div>
      {(error || formError || catalogs.error) && (
        <MedicationFeedback>
          {formError ?? error ?? catalogs.error ?? ''}
        </MedicationFeedback>
      )}
      {createdMedication && (
        <div className="space-y-3">
          <MedicationFeedback tone="success">
            El medicamento se registró correctamente.
          </MedicationFeedback>
          <MedicationCard medication={createdMedication} />
        </div>
      )}
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="grid gap-2 text-sm font-medium text-on-surface sm:col-span-2">
          Nombre
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Contenido
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            min={1}
            onChange={(event) => setContent(event.target.value)}
            required
            step={1}
            type="number"
            value={content}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Presentación
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setPresentation(event.target.value)}
            required
            value={presentation}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="medication-laboratory">
          Laboratorio (opcional)
          <select
            className="rounded-lg bg-surface-container-low px-4 py-3 text-sm focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="medication-laboratory"
            onChange={(event) => setLaboratoryId(event.target.value)}
            value={laboratoryId}
          >
            <option value="">Sin laboratorio asociado</option>
            {catalogs.laboratories?.map((laboratory) => (
              <option
                key={laboratory.laboratoryId}
                value={laboratory.laboratoryId}
              >
                {laboratory.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface" htmlFor="medication-ingredients">
          Principios activos
          <select
            className="min-h-28 rounded-lg bg-surface-container-low px-4 py-3 text-sm focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="medication-ingredients"
            multiple
            onChange={(event) =>
              setIngredientIds(
                Array.from(
                  event.currentTarget.selectedOptions,
                  (option) => option.value,
                ),
              )
            }
            value={ingredientIds}
          >
            {catalogs.activeIngredients?.map((ingredient) => (
              <option
                key={ingredient.ingredientId}
                value={ingredient.ingredientId}
              >
                {ingredient.name}
              </option>
            ))}
          </select>
          <span className="text-xs font-normal text-on-surface-variant">
            Puedes seleccionar varios.
          </span>
        </label>
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60 sm:col-span-2"
          disabled={isLoading || catalogs.isLoading || Boolean(catalogs.error)}
          type="submit"
        >
          {isLoading ? 'Registrando…' : 'Registrar medicamento'}
        </button>
      </form>
    </section>
  );
}
