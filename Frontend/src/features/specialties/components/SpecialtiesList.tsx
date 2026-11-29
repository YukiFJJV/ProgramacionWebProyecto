import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import type { SpecialtyResponseDto } from '../types/specialties';

interface SpecialtiesListProps {
  isAdmin: boolean;
  onEdit: (specialty: SpecialtyResponseDto) => void;
  specialties: SpecialtyResponseDto[];
}

export function SpecialtiesList({
  isAdmin,
  onEdit,
  specialties,
}: SpecialtiesListProps) {
  const { role } = useAuth();

  if (specialties.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center text-sm text-on-surface-variant">
        El catálogo todavía no tiene especialidades.
      </div>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {specialties.map((specialty) => (
        <li
          className="flex items-center justify-between gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm"
          key={specialty.specialtyId}
        >
          <div className="min-w-0">
            <p className="break-words font-semibold text-on-surface">
              {specialty.specialtyName}
            </p>
            {role === 'SUPER_ADMIN' && (
              <p className="mt-1 break-all text-xs text-outline">
                {specialty.specialtyId}
              </p>
            )}
          </div>
          {isAdmin ? (
            <button
              className="shrink-0 rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              onClick={() => onEdit(specialty)}
              type="button"
            >
              Editar
            </button>
          ) : role === 'PATIENT' || role === 'USER' ? (
            <Link
              className="shrink-0 rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to={`/psychologists?specialtyId=${encodeURIComponent(specialty.specialtyId)}`}
            >
              Ver psicólogos
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
