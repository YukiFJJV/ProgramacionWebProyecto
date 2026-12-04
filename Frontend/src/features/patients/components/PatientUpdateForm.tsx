import { useState, type FormEvent } from 'react';
import type {
  PatientResponseDto,
  PatientUpdateRequestDto,
} from '../types/patients';
import { PatientFeedback } from './PatientFeedback';
import { createPatientUpdateSchema } from '../schemas/patient.schema';

interface PatientUpdateFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: PatientUpdateRequestDto,
  ) => Promise<PatientResponseDto | null>;
  patient: PatientResponseDto;
}

export function PatientUpdateForm({
  error,
  isLoading,
  onSubmit,
  patient,
}: PatientUpdateFormProps) {
  const [firstName, setFirstName] = useState(patient.user.firstName);
  const [lastName, setLastName] = useState(patient.user.lastName);
  const [email, setEmail] = useState(patient.user.email);
  const [phoneNumber, setPhoneNumber] = useState(
    patient.user.phone?.phoneNumber ?? patient.user.phones[0]?.phoneNumber ?? '',
  );
  const [birthDate, setBirthDate] = useState(patient.birthDate);
  const [description, setDescription] = useState(patient.description ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccess(false);

    const originalPhone =
      patient.user.phone?.phoneNumber ?? patient.user.phones[0]?.phoneNumber ?? '';
    const phoneResult = createPatientUpdateSchema(originalPhone).safeParse({
      phoneNumber,
    });
    if (!phoneResult.success) {
      setFormError(
        phoneResult.error.flatten().fieldErrors.phoneNumber?.[0] ??
        'Revisa los datos del paciente.',
      );
      return;
    }

    const request: PatientUpdateRequestDto = {};
    if (firstName !== patient.user.firstName) request.firstName = firstName;
    if (lastName !== patient.user.lastName) request.lastName = lastName;
    if (email !== patient.user.email) request.email = email;
    if (phoneNumber !== originalPhone && phoneNumber) {
      request.phoneNumber = phoneNumber;
    }
    if (birthDate !== patient.birthDate) request.birthDate = birthDate;
    if (description !== (patient.description ?? '')) {
      request.description = description;
    }

    if (Object.keys(request).length === 0) {
      setFormError('Modifica al menos un campo antes de guardar.');
      return;
    }

    setSuccess((await onSubmit(request)) !== null);
  }

  return (
    <form
      className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="font-editorial text-2xl tracking-tight text-on-surface">
          Actualizar perfil
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          Solo se enviarán los campos que cambies. El teléfono debe contener
          ocho dígitos; no se puede borrar desde este endpoint.
        </p>
      </div>
      {(error || formError) && (
        <PatientFeedback>{formError ?? error ?? ''}</PatientFeedback>
      )}
      {success && (
        <PatientFeedback tone="success">
          El perfil se actualizó correctamente.
        </PatientFeedback>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Nombre
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setFirstName(event.target.value)}
            required
            value={firstName}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Apellido
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setLastName(event.target.value)}
            required
            value={lastName}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Correo electrónico
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Teléfono
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            inputMode="numeric"
            maxLength={8}
            onChange={(event) => setPhoneNumber(event.target.value)}
            pattern="[0-9]{8}"
            placeholder="8 dígitos"
            value={phoneNumber}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-on-surface">
          Fecha de nacimiento
          <input
            className="rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
            max={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setBirthDate(event.target.value)}
            required
            type="date"
            value={birthDate}
          />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Descripción
        <textarea
          className="min-h-28 rounded-lg bg-surface-container-low px-4 py-3 focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setDescription(event.target.value)}
          value={description}
        />
      </label>
      <button
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Guardando…' : 'Guardar cambios'}
      </button>
    </form>
  );
}
