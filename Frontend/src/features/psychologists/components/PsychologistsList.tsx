import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import type { PsychologistSummaryResponseDto } from '../types/psychologists';

interface PsychologistsListProps {
  psychologists: PsychologistSummaryResponseDto[];
}

export function PsychologistsList({
  psychologists,
}: PsychologistsListProps) {
  const { role } = useAuth();

  if (psychologists.length === 0) {
    return (
      <p className="rounded-xl bg-surface-container-lowest p-8 text-center text-sm text-on-surface-variant">
        No se encontraron psicólogos con esos filtros.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {psychologists.map((psychologist) => (
        <li
          className="rounded-xl bg-surface-container-lowest p-6 shadow-sm"
          key={psychologist.psychologistId}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary">
              <span
                className="material-symbols-outlined text-[24px]"
                aria-hidden="true"
              >
                psychology
              </span>
            </div>
            <div className="min-w-0">
              <h3 className="font-editorial text-xl tracking-tight text-on-surface">
                {psychologist.firstName} {psychologist.lastName}
              </h3>
              <p className="mt-1 text-sm text-on-surface-variant">
                {psychologist.specialty?.specialtyName ??
                  'Especialidad no disponible'}
              </p>
              <p className="mt-3 text-xs text-outline">
                Licencia: {psychologist.licenseNumber}
              </p>
              {role === 'SUPER_ADMIN' && (
                <p className="mt-2 break-all text-xs text-outline">
                  {psychologist.psychologistId}
                </p>
              )}
              <Link
                className="mt-5 inline-flex rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                to={`/psychologists/${encodeURIComponent(psychologist.psychologistId)}`}
              >
                Ver perfil
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
