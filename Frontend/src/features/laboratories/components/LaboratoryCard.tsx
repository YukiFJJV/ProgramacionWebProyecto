import { useState } from 'react';
import { useAuth } from '../../../shared/auth/AuthContext';
import type {
  LaboratoryResponseDto,
  UpdateLaboratoryRequestDto,
} from '../types/laboratories';
import { LaboratoryUpdateForm } from './LaboratoryUpdateForm';

interface LaboratoryCardProps {
  deleteIsLoading: boolean;
  laboratory: LaboratoryResponseDto;
  onDelete: (laboratory: LaboratoryResponseDto) => void;
  onUpdate: (
    laboratoryId: string,
    request: UpdateLaboratoryRequestDto,
  ) => Promise<LaboratoryResponseDto | null>;
  updateError: string | null;
  updateIsLoading: boolean;
}

export function LaboratoryCard({
  deleteIsLoading,
  laboratory,
  onDelete,
  onUpdate,
  updateError,
  updateIsLoading,
}: LaboratoryCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { role } = useAuth();

  return (
    <article className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
            Laboratorio
          </p>
          <h3 className="mt-2 font-editorial text-xl tracking-tight text-on-surface">
            {laboratory.name}
          </h3>
          <p className="mt-2 text-sm text-on-surface-variant">
            {laboratory.phone
              ? `Teléfono: ${laboratory.phone.phoneNumber}`
              : 'Sin teléfono asociado'}
          </p>
          {role === 'SUPER_ADMIN' && (
            <p className="mt-2 break-all text-xs text-outline">
              ID: {laboratory.laboratoryId}
            </p>
          )}
        </div>
        {!isEditing && (
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              onClick={() => setIsEditing(true)}
              type="button"
            >
              Editar
            </button>
            <button
              className="rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-on-secondary transition-colors hover:bg-on-secondary-container disabled:cursor-wait disabled:opacity-60"
              disabled={deleteIsLoading}
              onClick={() => onDelete(laboratory)}
              type="button"
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
      {isEditing && (
        <div className="mt-5">
          <LaboratoryUpdateForm
            error={updateError}
            isLoading={updateIsLoading}
            laboratory={laboratory}
            onCancel={() => setIsEditing(false)}
            onSubmit={onUpdate}
          />
        </div>
      )}
    </article>
  );
}
