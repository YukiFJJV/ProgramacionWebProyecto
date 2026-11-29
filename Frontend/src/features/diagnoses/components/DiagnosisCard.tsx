import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import type { DiagnosisResponseDto } from '../types/diagnoses';

interface DiagnosisCardProps {
  diagnosis: DiagnosisResponseDto;
}

export function DiagnosisCard({ diagnosis }: DiagnosisCardProps) {
  const { role } = useAuth();

  return (
    <article className="flex h-full flex-col justify-between gap-5 rounded-xl bg-surface-container-lowest p-5 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          Diagnóstico activo
        </p>
        <h2 className="mt-2 font-editorial text-xl tracking-tight text-on-surface">
          {diagnosis.name}
        </h2>
        {role === 'SUPER_ADMIN' && (
          <p className="mt-3 break-all font-mono text-xs text-on-surface-variant">
            ID: {diagnosis.diagnosisId}
          </p>
        )}
      </div>
      <Link
        className="inline-flex items-center gap-2 self-start rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
        to={`/diagnoses/${encodeURIComponent(diagnosis.diagnosisId)}`}
      >
        Ver detalles
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          arrow_forward
        </span>
      </Link>
    </article>
  );
}
