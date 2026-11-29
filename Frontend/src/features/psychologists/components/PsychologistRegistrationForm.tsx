import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { createPsychologist } from '../api/psychologistsApi';
import { usePsychologistMutation } from '../hooks/usePsychologistMutation';
import { useSpecialties } from '../../specialties/hooks/useSpecialties';
import { useActiveTenants } from '../../tenants/hooks/useActiveTenants';
import type {
  PsychologistCreateRequestDto,
  PsychologistDetailResponseDto,
} from '../types/psychologists';
import { PsychologistFeedback } from './PsychologistFeedback';
import { PsychologistField } from './PsychologistField';

const passwordPattern = '(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}';

export function PsychologistRegistrationForm() {
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const specialties = useSpecialties();
  const tenants = useActiveTenants(role === 'SUPER_ADMIN');
  const { execute, error, isLoading } = usePsychologistMutation<
    PsychologistDetailResponseDto,
    [PsychologistCreateRequestDto]
  >(createPsychologist);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) {
      return;
    }

    const psychologist = await execute({
      user: {
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phoneNumber.trim() || null,
      },
      specialtyId: specialtyId.trim(),
      licenseNumber: licenseNumber.trim(),
      ...(role === 'SUPER_ADMIN'
        ? { tenantId }
        : { adminId: user.userId }),
    });

    if (psychologist) {
      navigate(`/psychologists/${encodeURIComponent(psychologist.psychologistId)}`);
    }
  }

  if (!user) {
    return (
      <PsychologistFeedback>
        No se pudo identificar al administrador autenticado.
      </PsychologistFeedback>
    );
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        {role === 'SUPER_ADMIN' && (
          <PsychologistField
            htmlFor="psychologist-tenant"
            label="Empresa"
            hint="Selecciona la empresa a la que pertenecerá el psicólogo."
          >
            <select
              className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
              disabled={tenants.isLoading || !tenants.data}
              id="psychologist-tenant"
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
          </PsychologistField>
        )}
        <PsychologistField htmlFor="psychologist-first-name" label="Nombre">
          <input
            autoComplete="given-name"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-first-name"
            onChange={(event) => setFirstName(event.target.value)}
            required
            value={firstName}
          />
        </PsychologistField>
        <PsychologistField htmlFor="psychologist-last-name" label="Apellido">
          <input
            autoComplete="family-name"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-last-name"
            onChange={(event) => setLastName(event.target.value)}
            required
            value={lastName}
          />
        </PsychologistField>
        <PsychologistField htmlFor="psychologist-email" label="Correo electrónico">
          <input
            autoComplete="email"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </PsychologistField>
        <PsychologistField
          htmlFor="psychologist-password"
          label="Contraseña inicial"
          hint="Mínimo 8 caracteres, con mayúscula, minúscula y número."
        >
          <input
            autoComplete="new-password"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-password"
            onChange={(event) => setPassword(event.target.value)}
            pattern={passwordPattern}
            required
            title="Debe tener al menos 8 caracteres e incluir mayúscula, minúscula y número."
            type="password"
            value={password}
          />
        </PsychologistField>
        <PsychologistField
          htmlFor="psychologist-phone"
          label="Teléfono (opcional)"
          hint="Si se proporciona, debe contener exactamente 8 dígitos."
        >
          <input
            autoComplete="tel"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-phone"
            maxLength={8}
            onChange={(event) => setPhoneNumber(event.target.value)}
            pattern="[0-9]{8}"
            title="Ingresa exactamente 8 dígitos o deja el campo vacío."
            value={phoneNumber}
          />
        </PsychologistField>
        <PsychologistField
          htmlFor="psychologist-specialty"
          label="Especialidad"
          hint="Selecciona una especialidad registrada en el sistema."
        >
          <select
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-specialty"
            onChange={(event) => setSpecialtyId(event.target.value)}
            required
            value={specialtyId}
          >
            <option value="" disabled>
              {specialties.isLoading
                ? 'Cargando especialidades…'
                : 'Selecciona una especialidad'}
            </option>
            {specialties.data?.map((specialty) => (
              <option key={specialty.specialtyId} value={specialty.specialtyId}>
                {specialty.specialtyName}
              </option>
            ))}
          </select>
        </PsychologistField>
        <PsychologistField
          htmlFor="psychologist-license-number"
          label="Número de licencia"
          hint="Debe contener exactamente 6 caracteres."
        >
          <input
            autoComplete="off"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-license-number"
            maxLength={6}
            minLength={6}
            onChange={(event) => setLicenseNumber(event.target.value)}
            required
            value={licenseNumber}
          />
        </PsychologistField>
      </div>
      {specialties.error && (
        <PsychologistFeedback>{specialties.error}</PsychologistFeedback>
      )}
      {tenants.error && (
        <PsychologistFeedback>{tenants.error}</PsychologistFeedback>
      )}
      {!tenants.isLoading && tenants.data?.length === 0 && role === 'SUPER_ADMIN' && (
        <PsychologistFeedback>
          No hay empresas activas para registrar psicólogos.
        </PsychologistFeedback>
      )}
      {!specialties.isLoading && specialties.data?.length === 0 && (
        <PsychologistFeedback>
          No hay especialidades registradas para seleccionar.
        </PsychologistFeedback>
      )}
      {error && <PsychologistFeedback>{error}</PsychologistFeedback>}
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={
          isLoading ||
          tenants.isLoading ||
          (role === 'SUPER_ADMIN' && (!tenants.data || tenants.data.length === 0)) ||
          specialties.isLoading ||
          !specialties.data ||
          specialties.data.length === 0
        }
        type="submit"
      >
        {isLoading ? 'Registrando…' : 'Registrar psicólogo'}
      </button>
    </form>
  );
}
