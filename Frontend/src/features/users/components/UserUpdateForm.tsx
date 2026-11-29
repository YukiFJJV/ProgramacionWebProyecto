import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  UserResponseDto,
  UserUpdateRequestDto,
} from '../types/users';
import { useRoles } from '../../roles/hooks/useRoles';
import { useSpecialties } from '../../specialties/hooks/useSpecialties';
import { FeedbackMessage } from './FeedbackMessage';
import { UserField } from './UserField';

interface UserUpdateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: UserUpdateRequestDto) => Promise<void>;
  success: boolean;
  user: UserResponseDto;
}

const roleLabels: Record<string, string> = {
  USER: 'Usuario',
  PATIENT: 'Paciente',
  PSYCHOLOGIST: 'Psicólogo',
};

export function UserUpdateForm({
  error,
  isLoading,
  onSubmit,
  success,
  user,
}: UserUpdateFormProps) {
  const [email, setEmail] = useState(user.email);
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [phoneNumber, setPhoneNumber] = useState(user.phone?.phoneNumber ?? '');
  const [roleId, setRoleId] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [active, setActive] = useState('');
  const roles = useRoles();
  const specialties = useSpecialties();
  const selectedRole = roles.data?.find((role) => role.roleId === roleId);
  const isAssigningPsychologist = selectedRole?.name === 'PSYCHOLOGIST';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      email: email.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      ...(phoneNumber && { phoneNumber }),
      ...(roleId && { roleId }),
      ...(selectedRole?.name === 'PATIENT' && birthDate && { birthDate }),
      ...(isAssigningPsychologist && { specialtyId, licenseNumber: licenseNumber.trim() }),
      ...(active && { active: active === 'true' }),
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <UserField
          id="firstName"
          label="Nombre"
          onChange={setFirstName}
          value={firstName}
          inputProps={{ autoComplete: 'given-name', required: true }}
        />
        <UserField
          id="lastName"
          label="Apellido"
          onChange={setLastName}
          value={lastName}
          inputProps={{ autoComplete: 'family-name', required: true }}
        />
      </div>
      <UserField
        id="email"
        label="Correo electrónico"
        onChange={setEmail}
        value={email}
        inputProps={{ autoComplete: 'email', required: true, type: 'email' }}
      />
      <UserField
        id="phoneNumber"
        label="Teléfono principal"
        onChange={setPhoneNumber}
        value={phoneNumber}
        helperText="Debe contener exactamente 8 dígitos. Déjalo vacío si no deseas cambiarlo."
        inputProps={{
          inputMode: 'numeric',
          maxLength: 8,
          pattern: '\\d{8}',
          placeholder: '8 dígitos',
          title: 'El teléfono debe contener exactamente 8 dígitos.',
          type: 'tel',
        }}
      />
      <label className="block text-sm font-semibold text-on-surface" htmlFor="roleId">
        Nuevo rol (opcional)
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={roles.isLoading || !roles.data}
          id="roleId"
          onChange={(event) => setRoleId(event.target.value)}
          value={roleId}
        >
          <option value="">Sin cambios</option>
          {roles.data?.map((role) => (
            <option key={role.roleId} value={role.roleId}>
              {roleLabels[role.name] ?? role.name}
            </option>
          ))}
        </select>
        <span className="mt-2 block text-xs font-normal text-on-surface-variant">
          Los roles asignables se obtienen del sistema.
        </span>
      </label>
      {roles.error && <FeedbackMessage tone="error">{roles.error}</FeedbackMessage>}
      {isAssigningPsychologist && (
        <div className="grid gap-5 sm:grid-cols-2">
          <label
            className="block text-sm font-semibold text-on-surface"
            htmlFor="specialtyId"
          >
            Especialidad
            <select
              className="mt-2 w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
              disabled={specialties.isLoading || !specialties.data?.length}
              id="specialtyId"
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
          </label>
          <UserField
            id="licenseNumber"
            label="Número de licencia"
            onChange={setLicenseNumber}
            value={licenseNumber}
            inputProps={{
              autoComplete: 'off',
              maxLength: 6,
              minLength: 6,
              pattern: '.{6}',
              required: true,
              title: 'Debe contener exactamente 6 caracteres.',
            }}
          />
        </div>
      )}
      {isAssigningPsychologist && specialties.error && (
        <FeedbackMessage tone="error">{specialties.error}</FeedbackMessage>
      )}
      {isAssigningPsychologist &&
        !specialties.isLoading &&
        specialties.data?.length === 0 && (
          <FeedbackMessage tone="error">
            No hay especialidades registradas para crear el perfil profesional.
          </FeedbackMessage>
        )}
      <UserField
        id="birthDate"
        label="Fecha de nacimiento (si el nuevo rol es paciente)"
        onChange={setBirthDate}
        value={birthDate}
        helperText="Se requiere para crear el perfil asociado al rol de paciente."
        inputProps={{
          disabled: selectedRole?.name !== 'PATIENT',
          max: new Date().toISOString().slice(0, 10),
          required: selectedRole?.name === 'PATIENT',
          type: 'date',
        }}
      />
      <label className="block text-sm font-semibold text-on-surface" htmlFor="active">
        Cambiar acceso (opcional)
        <select
          className="mt-2 w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm font-normal text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20"
          id="active"
          onChange={(event) => setActive(event.target.value)}
          value={active}
        >
          <option value="">Sin cambios</option>
          <option value="true">Habilitar acceso</option>
          <option value="false">Deshabilitar acceso</option>
        </select>
      </label>

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {success && (
        <FeedbackMessage tone="success">Los cambios del usuario se guardaron.</FeedbackMessage>
      )}

      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={
          isLoading ||
          (isAssigningPsychologist &&
            (specialties.isLoading || !specialties.data?.length))
        }
        type="submit"
      >
        {isLoading ? 'Guardando…' : 'Guardar cambios'}
      </button>
    </form>
  );
}
