import { useAuth } from '../../../shared/auth/AuthContext';
import type { MedicationResponseDto } from '../types/medications';

interface MedicationCardProps {
  medication: MedicationResponseDto;
}

export function MedicationCard({ medication }: MedicationCardProps) {
  const { role } = useAuth();

  return (
    <article className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h3 className="font-editorial text-xl tracking-tight text-on-surface">
            {medication.name}
          </h3>
          <p className="mt-1 text-sm text-on-surface-variant">
            {medication.presentation} · {medication.content}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            medication
          </span>
          Catálogo
        </span>
      </div>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-surface-container-low p-4">
          <dt className="text-xs uppercase tracking-wide text-outline">
            Laboratorio
          </dt>
          <dd className="mt-1 font-medium text-on-surface">
            {medication.laboratory?.name ?? 'Sin laboratorio asignado'}
          </dd>
          {medication.laboratory?.phone && (
            <dd className="mt-1 text-sm text-on-surface-variant">
              {medication.laboratory.phone.phoneNumber}
            </dd>
          )}
        </div>
        <div className="rounded-lg bg-surface-container-low p-4">
          <dt className="text-xs uppercase tracking-wide text-outline">
            Principios activos
          </dt>
          <dd className="mt-1 text-sm leading-6 text-on-surface">
            {medication.ingredients.length > 0
              ? medication.ingredients.map((ingredient) => ingredient.name).join(', ')
              : 'No registrados'}
          </dd>
        </div>
      </dl>
      {role === 'SUPER_ADMIN' && (
        <p className="mt-4 break-all text-xs text-outline">
          ID de medicamento: {medication.medicationId}
        </p>
      )}
    </article>
  );
}
