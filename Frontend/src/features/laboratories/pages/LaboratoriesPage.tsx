import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createLaboratory,
  deleteLaboratory,
  updateLaboratory,
} from '../api/laboratoriesApi';
import {
  DeleteLaboratoryDialog,
  LaboratoriesList,
  LaboratoryCreateForm,
  LaboratoryFeedback,
} from '../components';
import { useLaboratories } from '../hooks/useLaboratories';
import { useLaboratoryMutation } from '../hooks/useLaboratoryMutation';
import type {
  CreateLaboratoryRequestDto,
  LaboratoryResponseDto,
  UpdateLaboratoryRequestDto,
} from '../types/laboratories';

export function LaboratoriesPage() {
  const { data, error, isLoading, reload } = useLaboratories();
  const {
    execute: saveLaboratory,
    error: createError,
    isLoading: isCreating,
  } = useLaboratoryMutation(createLaboratory);
  const {
    execute: saveLaboratoryChanges,
    error: updateError,
    isLoading: isUpdating,
  } = useLaboratoryMutation(updateLaboratory);
  const {
    execute: removeLaboratory,
    error: deleteError,
    isLoading: isDeleting,
  } = useLaboratoryMutation(deleteLaboratory);
  const [laboratoryToDelete, setLaboratoryToDelete] =
    useState<LaboratoryResponseDto | null>(null);
  const [lastUpdatedLaboratoryId, setLastUpdatedLaboratoryId] = useState<
    string | null
  >(null);

  async function handleCreate(request: CreateLaboratoryRequestDto) {
    const laboratory = await saveLaboratory(request);
    if (laboratory) {
      reload();
    }
    return laboratory;
  }

  async function handleUpdate(
    laboratoryId: string,
    request: UpdateLaboratoryRequestDto,
  ) {
    setLastUpdatedLaboratoryId(laboratoryId);
    const laboratory = await saveLaboratoryChanges(laboratoryId, request);
    if (laboratory) {
      reload();
    }
    return laboratory;
  }

  async function handleDelete(): Promise<boolean> {
    if (!laboratoryToDelete) {
      return false;
    }

    const deleted = await removeLaboratory(laboratoryToDelete.laboratoryId);
    if (deleted) {
      setLaboratoryToDelete(null);
      reload();
      return true;
    }
    return false;
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1100px] space-y-7">
        <header>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/session"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            Volver a mi sesión
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Catálogo clínico
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Laboratorios
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            Administra los laboratorios y su teléfono asociado. Un laboratorio
            vinculado a medicamentos no se puede eliminar.
          </p>
        </header>

        <LaboratoryCreateForm
          error={createError}
          isLoading={isCreating}
          onSubmit={handleCreate}
        />

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl tracking-tight">
              Laboratorios registrados
            </h2>
            {data && (
              <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
                {data.length}
              </span>
            )}
          </div>
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Cargando laboratorios…
            </p>
          )}
          {error && (
            <div className="space-y-3">
              <LaboratoryFeedback>{error}</LaboratoryFeedback>
              <button
                className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                onClick={reload}
                type="button"
              >
                Reintentar
              </button>
            </div>
          )}
          {data && !isLoading && (
            <LaboratoriesList
              deleteIsLoading={isDeleting}
              laboratories={data}
              onDelete={setLaboratoryToDelete}
              onUpdate={handleUpdate}
              updateError={updateError}
              updateErrorLaboratoryId={lastUpdatedLaboratoryId}
              updateIsLoading={isUpdating}
            />
          )}
        </section>
      </div>
      {laboratoryToDelete && (
        <DeleteLaboratoryDialog
          error={deleteError}
          isLoading={isDeleting}
          laboratory={laboratoryToDelete}
          onCancel={() => setLaboratoryToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </main>
  );
}
