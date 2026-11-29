import { useState, type FormEvent } from 'react';
import type {
  MedicationCreateRequestDto,
  MedicationResponseDto,
} from '../types/medications';
import { MedicationCard } from './MedicationCard';
import { MedicationFeedback } from './MedicationFeedback';

interface MedicationCreateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: MedicationCreateRequestDto,
  ) => Promise<MedicationResponseDto | null>;
}

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function MedicationCreateForm({
  error,
  isLoading,
  onSubmit,
}: MedicationCreateFormProps) {
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [presentation, setPresentation] = useState('');
  const [laboratoryId, setLaboratoryId] = useState('');
  const [ingredientIdsText, setIngredientIdsText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [createdMedication, setCreatedMedication] =
    useState<MedicationResponseDto | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setCreatedMedication(null);

    const trimmedLaboratoryId = laboratoryId.trim();
    if (trimmedLaboratoryId && !guidPattern.test(trimmedLaboratoryId)) {
      setFormError('El ID del laboratorio debe ser un GUID válido.');
      return;
    }

    const ingredientIds = ingredientIdsText
      .split(/[\s,;]+/)
      .map((ingredientId) => ingredientId.trim())
      .filter(Boolean);
    if (ingredientIds.some((ingredientId) => !guidPattern.test(ingredientId))) {
      setFormError('Cada ID de principio activo debe ser un GUID válido.');
      return;
    }

    const normalizedIngredientIds = ingredientIds.map((ingredientId) =>
      ingredientId.toLowerCase(),
    );
    if (new Set(normalizedIngredientIds).size !== normalizedIngredientIds.length) {
      setFormError('No puedes repetir un principio activo.');
      return;
    }

    const numericContent = Number(content);
    if (!Number.isInteger(numericContent) || numericContent <= 0) {
      setFormError('El contenido debe ser un número entero mayor que cero.');
      return;
    }

    const medication = await onSubmit({
      laboratoryId: trimmedLaboratoryId || null,
      name: name.trim(),
      content: numericContent,
      presentation: presentation.trim(),
      ingredientIds,
    });
    if (medication) {
      setCreatedMedication(medication);
      setName('');
      setContent('');
      setPresentation('');
      setLaboratoryId('');
      setIngredientIdsText('');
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
          Los IDs de laboratorio y principios activos deben existir en el
          catálogo. Esta pantalla usa únicamente los endpoints de medicamentos.
        </p>
      </div>
      {(error || formError) && (
        <MedicationFeedback>{formError ?? error ?? ''}</MedicationFeedback>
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
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          ID de laboratorio (opcional)
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setLaboratoryId(event.target.value)}
            placeholder="GUID"
            value={laboratoryId}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          IDs de principios activos
          <textarea
            className="min-h-24 rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setIngredientIdsText(event.target.value)}
            placeholder="GUIDs separados por coma o espacio"
            value={ingredientIdsText}
          />
        </label>
        <button
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60 sm:col-span-2"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? 'Registrando…' : 'Registrar medicamento'}
        </button>
      </form>
    </section>
  );
}
