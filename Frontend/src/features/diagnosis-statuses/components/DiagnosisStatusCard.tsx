import { useAuth } from '../../../shared/auth/AuthContext';
import type { DiagnosisStatusResponseDto } from '../types/diagnosisStatuses';

interface DiagnosisStatusCardProps {
  status: DiagnosisStatusResponseDto;
}

export function DiagnosisStatusCard({ status }: DiagnosisStatusCardProps) {
  const { role } = useAuth();

  return (
    <article className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <span
          className="material-symbols-outlined flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-[22px] text-primary"
          aria-hidden="true"
        >
          check_circle
        </span>
        <div className="min-w-0">
          <h2 className="font-editorial text-xl tracking-tight text-on-surface">
            {status.name}
          </h2>
          {role === 'SUPER_ADMIN' && (
            <p className="mt-2 break-all font-mono text-xs text-on-surface-variant">
              ID: {status.statusId}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
