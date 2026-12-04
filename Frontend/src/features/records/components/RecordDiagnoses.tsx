import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { DiagnosisQueryDto } from '../../diagnoses/types/diagnoses';
import { useDiagnosis } from '../../diagnoses/hooks/useDiagnosis';
import { useDiagnoses } from '../../diagnoses/hooks/useDiagnoses';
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

export function RecordDiagnoses({ onChanged, record }: RecordDiagnosesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchPage, setSearchPage] = useState(1);
  const [diagnosisId, setDiagnosisId] = useState('');
  const [notes, setNotes] = useState('');
  const searchQuery = useMemo<DiagnosisQueryDto>(
    () => ({
      search: debouncedSearch,
      page: searchPage,
      pageSize: 10,
      sortDirection: 'asc',
    }),
    [debouncedSearch, searchPage],
  );
  const diagnosisSearch = useDiagnoses(
    searchQuery,
    debouncedSearch.length >= 2 && !diagnosisId,
  );
  const selectedDiagnosis = useDiagnosis(diagnosisId || null);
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

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setSearchPage(1);
    }, 300);
    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!diagnosisId) {
      return;
    }

    const result = await upsert.execute(record.recordId, diagnosisId.trim(), {
      notes: notes.trim(),
    });

    if (result) {
      setDiagnosisId('');
      setSearchTerm('');
      setDebouncedSearch('');
      setSearchPage(1);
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
    name: string,
  ) {
    setDiagnosisId(id);
    setSearchTerm(name);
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
                        item.diagnosis.name,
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
          Busca por nombre y selecciona un diagnóstico activo del catálogo.
          La búsqueda ignora mayúsculas, pero no normaliza tildes.
        </p>
        <div className="space-y-5">
          <RecordField htmlFor="record-diagnosis-search" label="Buscar diagnóstico">
            <input
              autoComplete="off"
              className="w-full rounded-lg bg-surface-container-lowest px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/20"
              id="record-diagnosis-search"
              maxLength={200}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setDiagnosisId('');
              }}
              placeholder="Escribe al menos 2 caracteres"
              type="search"
              value={searchTerm}
            />
          </RecordField>
          {diagnosisId && (
            <section
              aria-live="polite"
              className="rounded-lg bg-surface-container-lowest p-4"
            >
              {selectedDiagnosis.isLoading && (
                <p className="text-sm text-on-surface-variant">
                  Cargando detalle del diagnóstico…
                </p>
              )}
              {selectedDiagnosis.error && (
                <RecordFeedback>{selectedDiagnosis.error}</RecordFeedback>
              )}
              {selectedDiagnosis.data && (
                <div>
                  <p className="font-semibold text-on-surface">
                    {selectedDiagnosis.data.name}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-on-surface-variant">
                    {selectedDiagnosis.data.description || 'Sin descripción.'}
                  </p>
                  <p className="mt-2 break-all text-xs text-outline">
                    ID: {selectedDiagnosis.data.diagnosisId}
                  </p>
                  <button
                    className="mt-3 text-sm font-semibold text-primary"
                    onClick={() => {
                      setDiagnosisId('');
                      setSearchTerm('');
                      setNotes('');
                    }}
                    type="button"
                  >
                    Quitar selección
                  </button>
                </div>
              )}
            </section>
          )}
          {diagnosisSearch.isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Buscando diagnósticos…
            </p>
          )}
          {diagnosisSearch.error && (
            <RecordFeedback>{diagnosisSearch.error}</RecordFeedback>
          )}
          {!diagnosisId && diagnosisSearch.data && !diagnosisSearch.isLoading && (
            <>
              {diagnosisSearch.data.items.length === 0 ? (
                <p aria-live="polite" className="text-sm text-on-surface-variant">
                  No se encontraron diagnósticos con ese nombre.
                </p>
              ) : (
                <ul aria-label="Resultados de diagnósticos" className="space-y-2">
                  {diagnosisSearch.data.items.map((diagnosis) => (
                    <li key={diagnosis.diagnosisId}>
                      <button
                        aria-pressed={diagnosisId === diagnosis.diagnosisId}
                        className="w-full rounded-lg bg-surface-container-lowest p-4 text-left transition-colors hover:bg-surface-container-high"
                        onClick={() => {
                          setDiagnosisId(diagnosis.diagnosisId);
                          setSearchTerm(diagnosis.name);
                          setNotes('');
                        }}
                        type="button"
                      >
                        <span className="block font-semibold text-on-surface">
                          {diagnosis.name}
                        </span>
                        <span className="mt-1 block text-sm text-on-surface-variant">
                          {diagnosis.description || 'Sin descripción.'}
                        </span>
                        <span className="mt-2 block break-all text-xs text-outline">
                          ID: {diagnosis.diagnosisId}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {diagnosisSearch.data.totalPages > 1 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-on-surface-variant">
                    Página {diagnosisSearch.data.page} de {diagnosisSearch.data.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      className="rounded-lg bg-surface-container px-3 py-2 font-semibold text-primary disabled:opacity-50"
                      disabled={!diagnosisSearch.data.hasPrevious}
                      onClick={() => setSearchPage((current) => current - 1)}
                      type="button"
                    >
                      Anterior
                    </button>
                    <button
                      className="rounded-lg bg-surface-container px-3 py-2 font-semibold text-primary disabled:opacity-50"
                      disabled={!diagnosisSearch.data.hasNext}
                      onClick={() => setSearchPage((current) => current + 1)}
                      type="button"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
          {!diagnosisId && searchTerm.trim().length > 0 && searchTerm.trim().length < 2 && (
            <p className="text-sm text-on-surface-variant">
              Escribe al menos 2 caracteres para buscar.
            </p>
          )}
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
              disabled={upsert.isLoading || !diagnosisId}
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
