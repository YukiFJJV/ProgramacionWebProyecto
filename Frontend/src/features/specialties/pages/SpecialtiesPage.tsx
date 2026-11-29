import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  SpecialtiesList,
  SpecialtyCreateForm,
  SpecialtyFeedback,
  SpecialtyUpdateForm,
} from '../components';
import { useSpecialties } from '../hooks/useSpecialties';
import { useSpecialtyMutation } from '../hooks/useSpecialtyMutation';
import { createSpecialty, updateSpecialty } from '../api/specialtiesApi';
import type {
  SpecialtyRequestDto,
  SpecialtyResponseDto,
} from '../types/specialties';
import { useAuth } from '../../../shared/auth/AuthContext';

export function SpecialtiesPage() {
  const { role } = useAuth();
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';
  const { data: specialties, error, isLoading, reload } = useSpecialties();
  const {
    execute: create,
    error: createError,
    isLoading: isCreating,
  } = useSpecialtyMutation(createSpecialty);
  const {
    execute: update,
    error: updateError,
    isLoading: isUpdating,
  } = useSpecialtyMutation(updateSpecialty);
  const [selectedSpecialty, setSelectedSpecialty] =
    useState<SpecialtyResponseDto | null>(null);

  async function handleCreate(request: SpecialtyRequestDto) {
    const result = await create(request);
    if (result) {
      reload();
    }
    return result;
  }

  async function handleUpdate(
    specialtyId: string,
    request: SpecialtyRequestDto,
  ) {
    const result = await update(specialtyId, request);
    if (result) {
      setSelectedSpecialty(result);
      reload();
    }
    return result;
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1000px] space-y-7">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Link className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/session">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              Volver a mi sesión
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Catálogo clínico
            </p>
            <h1 className="mt-2 font-editorial text-4xl tracking-tight">
              Especialidades
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Consulta las especialidades disponibles en PsyLink.
            </p>
          </div>
        </header>

        {error && <SpecialtyFeedback tone="error">{error}</SpecialtyFeedback>}
        {isAdmin && (
          <SpecialtyCreateForm
            error={createError}
            isLoading={isCreating}
            onSubmit={handleCreate}
          />
        )}
        {isAdmin && selectedSpecialty && (
          <SpecialtyUpdateForm
            error={updateError}
            isLoading={isUpdating}
            key={selectedSpecialty.specialtyId}
            onCancel={() => setSelectedSpecialty(null)}
            onSubmit={handleUpdate}
            specialty={selectedSpecialty}
          />
        )}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl tracking-tight">
              Catálogo
            </h2>
            <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
              {specialties?.length ?? 0}
            </span>
          </div>
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Cargando especialidades…
            </p>
          )}
          {specialties && (
            <SpecialtiesList
              isAdmin={isAdmin}
              onEdit={setSelectedSpecialty}
              specialties={specialties}
            />
          )}
        </section>
      </div>
    </main>
  );
}
