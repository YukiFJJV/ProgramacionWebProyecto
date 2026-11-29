import { useAuth } from '../../../shared/auth/AuthContext';
import type { RecordDetailResponseDto } from '../types/patients';

interface PatientRecordDetailsProps {
  record: RecordDetailResponseDto;
}

export function PatientRecordDetails({
  record,
}: PatientRecordDetailsProps) {
  const { role } = useAuth();

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-surface-container-lowest p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Expediente clínico
            </p>
            <h2 className="mt-2 font-editorial text-3xl tracking-tight text-on-surface">
              {record.patient.user.firstName} {record.patient.user.lastName}
            </h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              {record.patient.user.email}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-fixed px-3 py-1.5 text-xs font-semibold text-on-primary-fixed">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              lock
            </span>
            Acceso clínico autorizado
          </span>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-surface-container-low p-4">
            <dt className="text-xs uppercase tracking-wide text-outline">
              Puntuación de riesgo
            </dt>
            <dd className="mt-2 text-2xl font-semibold tabular-nums text-on-surface">
              {record.riskScore}
            </dd>
          </div>
          <div className="rounded-lg bg-surface-container-low p-4">
            <dt className="text-xs uppercase tracking-wide text-outline">
              Citas registradas
            </dt>
            <dd className="mt-2 text-2xl font-semibold tabular-nums text-on-surface">
              {record.appointments.length}
            </dd>
          </div>
          {role === 'SUPER_ADMIN' && (
            <div className="rounded-lg bg-surface-container-low p-4">
              <dt className="text-xs uppercase tracking-wide text-outline">
                ID de expediente
              </dt>
              <dd className="mt-2 break-all font-mono text-xs text-on-surface">
                {record.recordId}
              </dd>
            </div>
          )}
        </dl>
        {record.appointment && (
          <div className="mt-4 rounded-lg bg-surface-container-low p-4">
            <h3 className="font-semibold text-on-surface">Cita relacionada</h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              {record.appointment.dateAt} · {record.appointment.startsAt}–{record.appointment.endsAt}
              {record.appointment.psychologistName
                ? ` · ${record.appointment.psychologistName}`
                : ''}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-xl bg-surface-container-lowest p-6 shadow-sm">
        <h2 className="font-editorial text-2xl tracking-tight text-on-surface">
          Citas
        </h2>
        {record.appointments.length === 0 ? (
          <p className="mt-4 text-sm text-on-surface-variant">
            No hay citas asociadas.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-outline-variant">
            {record.appointments.map((appointment) => (
              <li className="py-4 first:pt-0 last:pb-0" key={appointment.appointmentId}>
                <p className="font-semibold text-on-surface">
                  {appointment.dateAt} · {appointment.startsAt}–{appointment.endsAt}
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {appointment.psychologistName ?? 'Psicólogo asignado'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl bg-surface-container-lowest p-6 shadow-sm">
        <h2 className="font-editorial text-2xl tracking-tight text-on-surface">
          Diagnósticos del expediente
        </h2>
        {record.diagnoses.length === 0 ? (
          <p className="mt-4 text-sm text-on-surface-variant">
            No hay diagnósticos asociados al expediente.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {record.diagnoses.map((entry, index) => (
              <li
                className="rounded-lg bg-surface-container-low p-4"
                key={`${entry.diagnosis.diagnosisId}-${index}`}
              >
                <h3 className="font-semibold text-on-surface">
                  {entry.diagnosis.name}
                </h3>
                {entry.diagnosis.description && (
                  <p className="mt-1 text-sm text-on-surface-variant">
                    {entry.diagnosis.description}
                  </p>
                )}
                {entry.notes && (
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-on-surface">
                    {entry.notes}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl bg-surface-container-lowest p-6 shadow-sm">
        <h2 className="font-editorial text-2xl tracking-tight text-on-surface">
          Prescripciones
        </h2>
        {record.prescriptions.length === 0 ? (
          <p className="mt-4 text-sm text-on-surface-variant">
            No hay prescripciones asociadas.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {record.prescriptions.map((prescription) => (
              <li
                className="rounded-lg bg-surface-container-low p-4"
                key={prescription.prescriptionId}
              >
                <h3 className="font-semibold text-on-surface">
                  {prescription.medication.name}
                </h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {prescription.medication.presentation} ·{' '}
                  {prescription.medication.content}
                  {prescription.dosage ? ` · ${prescription.dosage}` : ''}
                  {prescription.quantity !== null
                    ? ` · Cantidad: ${prescription.quantity}`
                    : ''}
                </p>
                {prescription.medication.laboratory && (
                  <p className="mt-2 text-sm text-on-surface-variant">
                    Laboratorio: {prescription.medication.laboratory.name}
                  </p>
                )}
                {prescription.medication.ingredients.length > 0 && (
                  <p className="mt-2 text-xs text-outline">
                    Ingredientes:{' '}
                    {prescription.medication.ingredients
                      .map((ingredient) => ingredient.name)
                      .join(', ')}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
