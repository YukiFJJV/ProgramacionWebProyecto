import { useState, type FormEvent } from 'react';
import {
  deleteRecordDiagnosis,
  upsertRecordDiagnosis,
} from '../api/recordsApi';
import { useRecordMutation } from '../hooks/useRecordMutation';
import type {
  RecordDetailResponseDto,
  RecordDiagnosisRequestDto,
} from '../types/records';
import { RecordFeedback } from './RecordFeedback';
import { RecordField } from './RecordField';

interface RecordDiagnosesProps {
  onChanged: () => void;
  record: RecordDetailResponseDto;
}

const guidPattern = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';

export function RecordDiagnoses({ onChanged, record }: RecordDiagnosesProps) {
  const [diagnosisId, setDiagnosisId] = useState('');
  const [notes, setNotes] = useState('');
  const upsert = useRecordMutation<
    Awaited<ReturnType<typeof upsertRecordDiagnosis>>,
    [string, string, RecordDiagnosisRequestDto]
  >(upsertRecordDiagnosis);
  const remove = useRecordMutation<
    true,
    [string, string]
  >(deleteRecordDiagnosis);

  const isEditing = record.diagnoses.some(
    (item) => item.diagnosis.diagnosisId === diagnosisId.trim(),
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await upsert.execute(record.recordId, diagnosisId.trim(), {
      notes: notes.trim(),
    });

    if (result) {
      setDiagnosisId('');
      setNotes('');
      onChanged();
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`¿Quitar el diagnóstico "${name}" de este expediente?`)) {
      return;
    }

    const result = await remove.execute(record.recordId, id);
    if (result) {
      onChanged();
    }
  }

  function selectDiagnosisForEdit(
    id: string,
    currentNotes: string | null,
  ) {
    setDiagnosisId(id);
    setNotes(currentNotes ?? '');
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-editorial text-2xl tracking-tight">Diagnósticos</h2>
        <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
          {record.diagnoses.length}
        </span>
      </div>

      {record.diagnoses.length === 0 ? (
        <p className="rounded-xl bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          No hay diagnósticos asociados.
        </p>
      ) : (
        <ul className="space-y-3">
          {record.diagnoses.map((item) => (
            <li
              className="rounded-xl bg-surface-container-lowest p-5 shadow-sm"
              key={item.diagnosis.diagnosisId}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <p className="font-semibold text-on-surface">
                    {item.diagnosis.name}
                  </p>
                  {item.diagnosis.description && (
                    <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                      {item.diagnosis.description}
                    </p>
                  )}
                  {item.notes && (
                    <p className="mt-3 whitespace-pre-wrap text-sm text-on-surface">
                      {item.notes}
                    </p>
                  )}
                  <p className="mt-3 break-all text-xs text-outline">
                    {item.diagnosis.diagnosisId}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    className="rounded-lg bg-surface-container px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                    onClick={() =>
                      selectDiagnosisForEdit(
                        item.diagnosis.diagnosisId,
                        item.notes,
                      )
                    }
                    type="button"
                  >
                    Editar notas
                  </button>
                  <button
                    className="rounded-lg bg-error-container px-3 py-2 text-sm font-semibold text-on-error-container transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={remove.isLoading}
                    onClick={() =>
                      void handleDelete(
                        item.diagnosis.diagnosisId,
                        item.diagnosis.name,
                      )
                    }
                    type="button"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form
        className="rounded-xl bg-surface-container-low p-5"
        onSubmit={handleSubmit}
      >
        <h3 className="font-semibold text-on-surface">
          {isEditing ? 'Actualizar notas del diagnóstico' : 'Asociar diagnóstico'}
        </h3>
        <p className="mb-5 mt-1 text-sm text-on-surface-variant">
          Ingresa el ID del diagnóstico del catálogo; el endpoint no ofrece un
          listado de diagnósticos.
        </p>
        <div className="space-y-5">
          <RecordField htmlFor="record-diagnosis-id" label="ID del diagnóstico">
            <input
              autoComplete="off"
              className="w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="record-diagnosis-id"
              onChange={(event) => setDiagnosisId(event.target.value)}
              pattern={guidPattern}
              required
              title="Ingresa un UUID válido."
              value={diagnosisId}
            />
          </RecordField>
          <RecordField htmlFor="record-diagnosis-notes" label="Notas (opcional)">
            <textarea
              className="min-h-28 w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="record-diagnosis-notes"
              maxLength={5000}
              onChange={(event) => setNotes(event.target.value)}
              value={notes}
            />
          </RecordField>
          {upsert.error && <RecordFeedback>{upsert.error}</RecordFeedback>}
          {remove.error && <RecordFeedback>{remove.error}</RecordFeedback>}
          <div className="flex flex-wrap gap-3">
            <button
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
              disabled={upsert.isLoading}
              type="submit"
            >
              {upsert.isLoading
                ? 'Guardando…'
                : isEditing
                  ? 'Guardar notas'
                  : 'Asociar diagnóstico'}
            </button>
            {isEditing && (
              <button
                className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                onClick={() => {
                  setDiagnosisId('');
                  setNotes('');
                }}
                type="button"
              >
                Cancelar edición
              </button>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
