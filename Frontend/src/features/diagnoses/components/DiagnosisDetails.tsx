import { useAuth } from '../../../shared/auth/AuthContext';
import type { DiagnosisDetailResponseDto } from '../types/diagnoses';

interface DiagnosisDetailsProps {
  diagnosis: DiagnosisDetailResponseDto;
}

export function DiagnosisDetails({ diagnosis }: DiagnosisDetailsProps) {
  const { role } = useAuth();

  return (
    <section className="rounded-xl bg-surface-container-lowest p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Catálogo activo
          </p>
          <h2 className="mt-2 font-editorial text-3xl tracking-tight text-on-surface">
            {diagnosis.name}
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-primary-fixed px-3 py-1.5 text-xs font-semibold text-on-primary-fixed">
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            verified_user
          </span>
          Disponible
        </span>
      </div>
      <div className="mt-6 rounded-lg bg-surface-container-low p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-outline">
          Descripción
        </h3>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-on-surface">
          {diagnosis.description || 'Sin descripción.'}
        </p>
      </div>
      {role === 'SUPER_ADMIN' && (
        <p className="mt-4 break-all font-mono text-xs text-outline">
          ID de diagnóstico: {diagnosis.diagnosisId}
        </p>
      )}
    </section>
  );
}
