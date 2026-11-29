import type { DiagnosisResponseDto } from '../types/diagnoses';
import { DiagnosisCard } from './DiagnosisCard';

interface DiagnosesListProps {
  diagnoses: DiagnosisResponseDto[];
}

export function DiagnosesList({ diagnoses }: DiagnosesListProps) {
  if (diagnoses.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className="material-symbols-outlined text-[32px] text-primary"
          aria-hidden="true"
        >
          search_off
        </span>
        <p className="mt-3 font-semibold text-on-surface">
          No se encontraron diagnósticos.
        </p>
        <p className="mt-1 text-sm text-on-surface-variant">
          Prueba con otro término de búsqueda.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {diagnoses.map((diagnosis) => (
        <li key={diagnosis.diagnosisId}>
          <DiagnosisCard diagnosis={diagnosis} />
        </li>
      ))}
    </ul>
  );
}
