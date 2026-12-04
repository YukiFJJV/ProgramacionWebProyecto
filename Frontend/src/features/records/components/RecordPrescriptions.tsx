import { useState, type FormEvent } from 'react';
import { useAuth } from '../../../shared/auth/AuthContext';
import {
  createPrescription,
  deletePrescription,
  updatePrescription,
} from '../api/recordsApi';
import { useRecordMutation } from '../hooks/useRecordMutation';
import type {
  PrescriptionRequestDto,
  PrescriptionResponseDto,
  PrescriptionUpdateRequestDto,
  RecordDetailResponseDto,
} from '../types/records';
import { RecordFeedback } from './RecordFeedback';
import { prescriptionUpdateSchema } from '../schemas/prescription.schema';
import { RecordField } from './RecordField';

interface RecordPrescriptionsProps {
  onChanged: () => void;
  record: RecordDetailResponseDto;
}

const guidPattern = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

export function RecordPrescriptions({
  onChanged,
  record,
}: RecordPrescriptionsProps) {
  const { role } = useAuth();
  const [medicationId, setMedicationId] = useState('');
  const [dosage, setDosage] = useState('');
  const [quantity, setQuantity] = useState('');
  const create = useRecordMutation<
    PrescriptionResponseDto,
    [string, PrescriptionRequestDto]
  >(createPrescription);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await create.execute(record.recordId, {
      medicationId: medicationId.trim(),
      dosage: dosage.trim(),
      quantity: Number(quantity),
    });

    if (result) {
      setMedicationId('');
      setDosage('');
      setQuantity('');
      onChanged();
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-editorial text-2xl tracking-tight">Prescripciones</h2>
        <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
          {record.prescriptions.length}
        </span>
      </div>

      {record.prescriptions.length === 0 ? (
        <p className="rounded-xl bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          No hay prescripciones asociadas.
        </p>
      ) : (
        <ul className="space-y-3">
          {record.prescriptions.map((prescription) => (
            <PrescriptionItem
              key={prescription.prescriptionId}
              onChanged={onChanged}
              prescription={prescription}
              showIds={role === 'SUPER_ADMIN'}
            />
          ))}
        </ul>
      )}

      <form
        className="rounded-xl bg-surface-container-low p-5"
        onSubmit={handleCreate}
      >
        <h3 className="font-semibold text-on-surface">Agregar prescripción</h3>
        <p className="mb-5 mt-1 text-sm text-on-surface-variant">
          Ingresa el ID de un medicamento existente; no hay un catálogo expuesto
          por este controlador.
        </p>
        <div className="space-y-5">
          <RecordField htmlFor="record-medication-id" label="ID del medicamento">
            <input
              autoComplete="off"
              className="w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="record-medication-id"
              onChange={(event) => setMedicationId(event.target.value)}
              pattern={guidPattern}
              required
              title="Ingresa un UUID válido."
              value={medicationId}
            />
          </RecordField>
          <RecordField htmlFor="record-medication-dosage" label="Dosis e instrucciones">
            <textarea
              className="min-h-24 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="record-medication-dosage"
              maxLength={1000}
              onChange={(event) => setDosage(event.target.value)}
              required
              value={dosage}
            />
          </RecordField>
          <RecordField htmlFor="record-medication-quantity" label="Cantidad">
            <input
              className="w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="record-medication-quantity"
              min={1}
              onChange={(event) => setQuantity(event.target.value)}
              required
              step={1}
              type="number"
              value={quantity}
            />
          </RecordField>
          {create.error && <RecordFeedback>{create.error}</RecordFeedback>}
          <button
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
            disabled={create.isLoading}
            type="submit"
          >
            {create.isLoading ? 'Guardando…' : 'Agregar prescripción'}
          </button>
        </div>
      </form>
    </section>
  );
}

interface PrescriptionItemProps {
  onChanged: () => void;
  prescription: PrescriptionResponseDto;
  showIds: boolean;
}

function PrescriptionItem({
  onChanged,
  prescription,
  showIds,
}: PrescriptionItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [medicationId, setMedicationId] = useState(
    prescription.medication.medicationId,
  );
  const [dosage, setDosage] = useState(prescription.dosage ?? '');
  const [quantity, setQuantity] = useState(
    prescription.quantity?.toString() ?? '',
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const update = useRecordMutation<
    PrescriptionResponseDto,
    [string, string, PrescriptionUpdateRequestDto]
  >(updatePrescription);
  const remove = useRecordMutation<true, [string, string]>(deletePrescription);

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationResult = prescriptionUpdateSchema.safeParse({
      medicationId: medicationId.trim() || null,
      dosage: dosage.trim() || null,
      quantity: quantity ? Number(quantity) : null,
    });
    if (!validationResult.success) {
      setValidationError(
        validationResult.error.issues[0]?.message ??
        'Revisa los datos de la prescripción.',
      );
      return;
    }

    const request: PrescriptionUpdateRequestDto = validationResult.data;
    setValidationError(null);
    const updated = await update.execute(
      prescription.recordId,
      prescription.prescriptionId,
      request,
    );

    if (updated) {
      setIsEditing(false);
      onChanged();
    }
  }

  async function handleDelete() {
    if (
      !window.confirm(
        `¿Eliminar la prescripción de "${prescription.medication.name}"?`,
      )
    ) {
      return;
    }

    const result = await remove.execute(
      prescription.recordId,
      prescription.prescriptionId,
    );
    if (result) {
      onChanged();
    }
  }

  return (
    <li className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <p className="font-semibold text-on-surface">
            {prescription.medication.name}
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            {prescription.medication.presentation} · {prescription.medication.content}
          </p>
          <p className="mt-2 text-sm text-on-surface">
            Dosis: {prescription.dosage || 'No especificada'} · Cantidad:{' '}
            {prescription.quantity ?? 'No especificada'}
          </p>
          {prescription.medication.laboratory && (
            <p className="mt-2 text-xs text-on-surface-variant">
              {prescription.medication.laboratory.name}
            </p>
          )}
          {prescription.medication.ingredients.length > 0 && (
            <p className="mt-2 text-xs text-on-surface-variant">
              Ingredientes:{' '}
              {prescription.medication.ingredients
                .map((ingredient) => ingredient.name)
                .join(', ')}
            </p>
          )}
          {showIds && (
            <>
              <p className="mt-3 break-all text-xs text-outline">
                ID de medicamento: {prescription.medication.medicationId}
              </p>
              <p className="mt-1 break-all text-xs text-outline">
                ID de prescripción: {prescription.prescriptionId}
              </p>
            </>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            className="rounded-lg bg-surface-container px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            onClick={() => setIsEditing((current) => !current)}
            type="button"
          >
            {isEditing ? 'Cerrar' : 'Editar'}
          </button>
          <button
            className="rounded-lg bg-error-container px-3 py-2 text-sm font-semibold text-on-error-container transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            disabled={remove.isLoading}
            onClick={() => void handleDelete()}
            type="button"
          >
            Eliminar
          </button>
        </div>
      </div>

      {isEditing && (
        <form
          className="mt-5 space-y-4 rounded-xl bg-surface-container-low p-5"
          onSubmit={handleUpdate}
        >
          <h3 className="font-semibold text-on-surface">Actualizar prescripción</h3>
          <RecordField
            htmlFor={`prescription-medication-${prescription.prescriptionId}`}
            label="ID del medicamento"
          >
            <input
              autoComplete="off"
              className="w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
              id={`prescription-medication-${prescription.prescriptionId}`}
              onChange={(event) => setMedicationId(event.target.value)}
              pattern={guidPattern}
              title="Ingresa un UUID válido."
              value={medicationId}
            />
          </RecordField>
          <RecordField
            htmlFor={`prescription-dosage-${prescription.prescriptionId}`}
            label="Dosis e instrucciones"
          >
            <textarea
              className="min-h-24 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
              id={`prescription-dosage-${prescription.prescriptionId}`}
              maxLength={1000}
              onChange={(event) => setDosage(event.target.value)}
              value={dosage}
            />
          </RecordField>
          <RecordField
            htmlFor={`prescription-quantity-${prescription.prescriptionId}`}
            label="Cantidad"
          >
            <input
              className="w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
              id={`prescription-quantity-${prescription.prescriptionId}`}
              min={1}
              onChange={(event) => setQuantity(event.target.value)}
              step={1}
              type="number"
              value={quantity}
            />
          </RecordField>
          {validationError && <RecordFeedback>{validationError}</RecordFeedback>}
          {update.error && <RecordFeedback>{update.error}</RecordFeedback>}
          {remove.error && <RecordFeedback>{remove.error}</RecordFeedback>}
          <button
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
            disabled={update.isLoading}
            type="submit"
          >
            {update.isLoading ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>
      )}
      {!isEditing && remove.error && (
        <div className="mt-4">
          <RecordFeedback>{remove.error}</RecordFeedback>
        </div>
      )}
    </li>
  );
}
