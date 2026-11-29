import type { MedicationResponseDto } from '../types/medications';
import { MedicationCard } from './MedicationCard';

interface MedicationsListProps {
  medications: MedicationResponseDto[];
}

export function MedicationsList({ medications }: MedicationsListProps) {
  if (medications.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className="material-symbols-outlined text-[32px] text-primary"
          aria-hidden="true"
        >
          search_off
        </span>
        <p className="mt-3 font-semibold text-on-surface">
          No se encontraron medicamentos.
        </p>
        <p className="mt-1 text-sm text-on-surface-variant">
          Ajusta los filtros o revisa los identificadores ingresados.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {medications.map((medication) => (
        <li key={medication.medicationId}>
          <MedicationCard medication={medication} />
        </li>
      ))}
    </ul>
  );
}
