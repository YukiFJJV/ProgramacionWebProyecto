import type {
  LaboratoryResponseDto,
  UpdateLaboratoryRequestDto,
} from '../types/laboratories';
import { LaboratoryCard } from './LaboratoryCard';

interface LaboratoriesListProps {
  deleteIsLoading: boolean;
  laboratories: LaboratoryResponseDto[];
  onDelete: (laboratory: LaboratoryResponseDto) => void;
  onUpdate: (
    laboratoryId: string,
    request: UpdateLaboratoryRequestDto,
  ) => Promise<LaboratoryResponseDto | null>;
  updateError: string | null;
  updateErrorLaboratoryId: string | null;
  updateIsLoading: boolean;
}

export function LaboratoriesList({
  deleteIsLoading,
  laboratories,
  onDelete,
  onUpdate,
  updateError,
  updateErrorLaboratoryId,
  updateIsLoading,
}: LaboratoriesListProps) {
  if (laboratories.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className="material-symbols-outlined text-[32px] text-primary"
          aria-hidden="true"
        >
          science
        </span>
        <p className="mt-3 font-semibold text-on-surface">
          Aún no hay laboratorios registrados.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {laboratories.map((laboratory) => (
        <li key={laboratory.laboratoryId}>
          <LaboratoryCard
            deleteIsLoading={deleteIsLoading}
            laboratory={laboratory}
            onDelete={onDelete}
            onUpdate={onUpdate}
            updateError={
              updateErrorLaboratoryId === laboratory.laboratoryId
                ? updateError
                : null
            }
            updateIsLoading={updateIsLoading}
          />
        </li>
      ))}
    </ul>
  );
}
