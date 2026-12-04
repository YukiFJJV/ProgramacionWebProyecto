import { useState } from 'react';
import { useAuth } from '../../../shared/auth/AuthContext';
import type { RecordDetailResponseDto } from '../types/records';
import { RecordAppointmentsList } from './RecordAppointmentsList';
import { RecordDiagnoses } from './RecordDiagnoses';
import { RecordPrescriptions } from './RecordPrescriptions';
import { RecordRiskForm } from './RecordRiskForm';

interface RecordDetailsProps {
  onChanged: () => void;
  record: RecordDetailResponseDto;
}

export function RecordDetails({ onChanged, record }: RecordDetailsProps) {
  const { role } = useAuth();
  const [riskScore, setRiskScore] = useState(record.riskScore);
  const patientName = `${record.patient.user.firstName} ${record.patient.user.lastName}`.trim();

  return (
    <article className="space-y-8">
      <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Expediente clínico
            </p>
            <h2 className="mt-2 font-editorial text-3xl tracking-tight text-on-surface">
              {patientName || 'Paciente'}
            </h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              {record.patient.age} años · Fecha de nacimiento:{' '}
              {record.patient.birthDate}
            </p>
            {record.patient.description && (
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-on-surface-variant">
                {record.patient.description}
              </p>
            )}
            {role === 'SUPER_ADMIN' && (
              <>
                <p className="mt-4 break-all text-xs text-outline">
                  ID del expediente: {record.recordId}
                </p>
                <p className="mt-1 break-all text-xs text-outline">
                  ID del paciente: {record.patient.patientId}
                </p>
              </>
            )}
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed">
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              lock
            </span>
            Acceso clínico protegido
          </span>
        </div>
        <div className="mt-6 rounded-xl bg-surface-container-low p-5">
          <p className="text-sm font-semibold text-on-surface">
            Nivel de riesgo actual: {riskScore}
          </p>
          <RecordRiskForm
            key={`${record.recordId}-${record.riskScore}`}
            onUpdated={setRiskScore}
            record={record}
          />
        </div>
      </section>

      <RecordAppointmentsList appointments={record.appointments} />
      <RecordDiagnoses onChanged={onChanged} record={record} />
      <RecordPrescriptions onChanged={onChanged} record={record} />
    </article>
  );
}
