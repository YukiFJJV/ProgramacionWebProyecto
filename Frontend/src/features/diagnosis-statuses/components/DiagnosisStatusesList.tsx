import type { DiagnosisStatusResponseDto } from '../types/diagnosisStatuses';
import { DiagnosisStatusCard } from './DiagnosisStatusCard';

interface DiagnosisStatusesListProps {
  statuses: DiagnosisStatusResponseDto[];
}

export function DiagnosisStatusesList({
  statuses,
}: DiagnosisStatusesListProps) {
  if (statuses.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className="material-symbols-outlined text-[32px] text-primary"
          aria-hidden="true"
        >
          info
        </span>
        <p className="mt-3 font-semibold text-on-surface">
          No hay estados de diagnóstico disponibles.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {statuses.map((status) => (
        <li key={status.statusId}>
          <DiagnosisStatusCard status={status} />
        </li>
      ))}
    </ul>
  );
}
