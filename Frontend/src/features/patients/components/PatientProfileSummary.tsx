import { useAuth } from '../../../shared/auth/AuthContext';
import type { PatientResponseDto } from '../types/patients';

interface PatientProfileSummaryProps {
  patient: PatientResponseDto;
}

export function PatientProfileSummary({
  patient,
}: PatientProfileSummaryProps) {
  const { role } = useAuth();

  return (
    <section className="rounded-xl bg-surface-container-lowest p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Perfil de paciente
          </p>
          <h2 className="mt-2 font-editorial text-3xl tracking-tight text-on-surface">
            {patient.user.firstName} {patient.user.lastName}
          </h2>
          <p className="mt-2 break-all text-sm text-on-surface-variant">
            {patient.user.email}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-primary-fixed px-3 py-1.5 text-xs font-semibold text-on-primary-fixed">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            lock
          </span>
          Información confidencial
        </span>
      </div>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg bg-surface-container-low p-4">
          <dt className="text-xs uppercase tracking-wide text-outline">
            Fecha de nacimiento
          </dt>
          <dd className="mt-2 font-medium tabular-nums text-on-surface">
            {patient.birthDate}
          </dd>
        </div>
        <div className="rounded-lg bg-surface-container-low p-4">
          <dt className="text-xs uppercase tracking-wide text-outline">Edad</dt>
          <dd className="mt-2 font-medium tabular-nums text-on-surface">
            {patient.age} años
          </dd>
        </div>
        <div className="rounded-lg bg-surface-container-low p-4">
          <dt className="text-xs uppercase tracking-wide text-outline">
            Teléfono
          </dt>
          <dd className="mt-2 font-medium text-on-surface">
            {patient.user.phone?.phoneNumber ??
              patient.user.phones[0]?.phoneNumber ??
              'No registrado'}
          </dd>
        </div>
        <div className="rounded-lg bg-surface-container-low p-4 sm:col-span-2 lg:col-span-3">
          <dt className="text-xs uppercase tracking-wide text-outline">
            Descripción
          </dt>
          <dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-on-surface">
            {patient.description || 'Sin descripción registrada.'}
          </dd>
        </div>
      </dl>
      {role === 'SUPER_ADMIN' && (
        <p className="mt-4 break-all text-xs text-outline">
          ID de paciente: {patient.patientId}
        </p>
      )}
    </section>
  );
}
