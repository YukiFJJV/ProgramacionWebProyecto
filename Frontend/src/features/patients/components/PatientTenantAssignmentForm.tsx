import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { useActiveTenants } from '../../tenants/hooks/useActiveTenants';
import type {
  AssignPatientTenantRequestDto,
  PatientResponseDto,
} from '../types/patients';
import { PatientFeedback } from './PatientFeedback';

interface PatientTenantAssignmentFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    patientId: string,
    request: AssignPatientTenantRequestDto,
  ) => Promise<PatientResponseDto | null>;
}

export function PatientTenantAssignmentForm({
  error,
  isLoading,
  onSubmit,
}: PatientTenantAssignmentFormProps) {
  const [searchParams] = useSearchParams();
  const { role, user } = useAuth();
  const isAdmin = role === 'ADMIN';
  const tenants = useActiveTenants(isAdmin || role === 'SUPER_ADMIN');
  const [patientId, setPatientId] = useState(
    searchParams.get('patientId') ?? '',
  );
  const [tenantId, setTenantId] = useState(
    role === 'ADMIN' ? user?.tenantId ?? '' : '',
  );
  const [result, setResult] = useState<PatientResponseDto | null>(null);
  const resultTenantName = tenants.data?.find(
    (tenant) => tenant.tenantId === result?.user.tenantId,
  )?.name;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const patient = await onSubmit(patientId.trim(), { tenantId: tenantId.trim() });
    setResult(patient);
  }

  return (
    <form
      className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="font-editorial text-2xl tracking-tight text-on-surface">
          Asignar empresa
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          {isAdmin
            ? 'La asignación se limitará a la empresa asociada a tu sesión.'
            : 'Selecciona la empresa a la que deseas asociar este paciente.'}
        </p>
      </div>
      {error && <PatientFeedback>{error}</PatientFeedback>}
      {result && (
        <PatientFeedback tone="success">
          {`Se actualizó la empresa de ${result.user.firstName} ${result.user.lastName}: ${resultTenantName ?? 'empresa seleccionada'}.`}
        </PatientFeedback>
      )}
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        ID de paciente
        <input
          className="rounded-lg bg-surface-container-low px-4 py-3 font-mono text-sm focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setPatientId(event.target.value)}
          required
          value={patientId}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Empresa de destino
        <select
          className="rounded-lg bg-surface-container-low px-4 py-3 text-sm focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={tenants.isLoading || !tenants.data || isAdmin}
          onChange={(event) => setTenantId(event.target.value)}
          required
          value={tenantId}
        >
          <option value="" disabled>
            {tenants.isLoading
              ? 'Cargando empresas…'
              : 'Selecciona una empresa'}
          </option>
          {tenants.data?.map((tenant) => (
            <option key={tenant.tenantId} value={tenant.tenantId}>
              {tenant.name}
            </option>
          ))}
        </select>
      </label>
      {tenants.error && <PatientFeedback>{tenants.error}</PatientFeedback>}
      <button
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
        disabled={
          isLoading ||
          tenants.isLoading ||
          !tenantId ||
          Boolean(tenants.error)
        }
        type="submit"
      >
        {isLoading ? 'Actualizando…' : 'Asignar paciente'}
      </button>
    </form>
  );
}
