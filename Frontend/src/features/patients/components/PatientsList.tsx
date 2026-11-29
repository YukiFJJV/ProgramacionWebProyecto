import { Link } from 'react-router-dom';
import type { PatientResponseDto } from '../types/patients';

interface PatientsListProps {
  patients: PatientResponseDto[];
}

export function PatientsList({ patients }: PatientsListProps) {
  if (patients.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className="material-symbols-outlined text-[32px] text-primary"
          aria-hidden="true"
        >
          person_search
        </span>
        <p className="mt-3 font-semibold text-on-surface">
          No hay pacientes para estos filtros.
        </p>
        <p className="mt-1 text-sm text-on-surface-variant">
          Prueba con otro término de búsqueda.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {patients.map((patient) => (
        <li
          className="rounded-xl bg-surface-container-lowest p-5 shadow-sm"
          key={patient.patientId}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-editorial text-xl tracking-tight text-on-surface">
                {patient.user.firstName} {patient.user.lastName}
              </h3>
              <p className="mt-1 break-all text-sm text-on-surface-variant">
                {patient.user.email}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
              {patient.age} años
            </span>
          </div>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-outline">
                Fecha de nacimiento
              </dt>
              <dd className="mt-1 tabular-nums text-on-surface">
                {patient.birthDate}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-outline">
                Teléfono
              </dt>
              <dd className="mt-1 text-on-surface">
                {patient.user.phone?.phoneNumber ??
                  patient.user.phones[0]?.phoneNumber ??
                  'No registrado'}
              </dd>
            </div>
          </dl>
          <Link
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to={`/patients/${encodeURIComponent(patient.patientId)}`}
          >
            Ver perfil
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
