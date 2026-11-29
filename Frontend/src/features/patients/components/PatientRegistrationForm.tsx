import { useState, type FormEvent } from 'react';
import type {
  PatientCreateRequestDto,
  PatientResponseDto,
} from '../types/patients';
import { PatientFeedback } from './PatientFeedback';

interface PatientRegistrationFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (
    request: PatientCreateRequestDto,
  ) => Promise<PatientResponseDto | null>;
}

export function PatientRegistrationForm({
  error,
  isLoading,
  onSubmit,
}: PatientRegistrationFormProps) {
  const [birthDate, setBirthDate] = useState('');
  const [description, setDescription] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(false);
    const patient = await onSubmit({
      birthDate,
      description: description.trim() || null,
    });
    setSuccess(patient !== null);
  }

  return (
    <form
      className="space-y-5 rounded-xl bg-surface-container-lowest p-6 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="font-editorial text-2xl tracking-tight text-on-surface">
          Perfil del paciente
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          Se asociará a tu cuenta y a la empresa de tu sesión.
        </p>
      </div>
      {error && <PatientFeedback>{error}</PatientFeedback>}
      {success && (
        <PatientFeedback tone="success">
          Tu perfil de paciente quedó registrado.
        </PatientFeedback>
      )}
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Fecha de nacimiento
        <input
          className="rounded-lg bg-surface-container-low px-4 py-3 text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          max={new Date().toISOString().slice(0, 10)}
          onChange={(event) => setBirthDate(event.target.value)}
          required
          type="date"
          value={birthDate}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium text-on-surface">
        Descripción (opcional)
        <textarea
          className="min-h-28 rounded-lg bg-surface-container-low px-4 py-3 text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Información que deseas agregar a tu perfil"
          value={description}
        />
      </label>
      <button
        className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Registrando…' : 'Registrar perfil'}
      </button>
    </form>
  );
}
