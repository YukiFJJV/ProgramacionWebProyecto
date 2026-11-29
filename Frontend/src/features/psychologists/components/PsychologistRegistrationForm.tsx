import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { createPsychologist } from '../api/psychologistsApi';
import { usePsychologistMutation } from '../hooks/usePsychologistMutation';
import type {
  PsychologistCreateRequestDto,
  PsychologistDetailResponseDto,
} from '../types/psychologists';
import { PsychologistFeedback } from './PsychologistFeedback';
import { PsychologistField } from './PsychologistField';

const guidPattern = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
const passwordPattern = '(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}';

export function PsychologistRegistrationForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [specialtyId, setSpecialtyId] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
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
      adminId: user.userId,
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
          htmlFor="psychologist-specialty-id"
          label="ID de especialidad"
          hint="Ingresa el UUID de una especialidad existente."
        >
          <input
            autoComplete="off"
            className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            id="psychologist-specialty-id"
            onChange={(event) => setSpecialtyId(event.target.value)}
            pattern={guidPattern}
            required
            title="Ingresa un UUID válido."
            value={specialtyId}
          />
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
      {error && <PsychologistFeedback>{error}</PsychologistFeedback>}
      <button
        className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Registrando…' : 'Registrar psicólogo'}
      </button>
    </form>
  );
}
