import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type {
  MyProfileResponseDto,
  MyProfileUpdateRequestDto,
} from '../types/users';
import { FeedbackMessage } from './FeedbackMessage';
import { UserField } from './UserField';
import { profileUpdateSchema } from '../schemas/profile.schema';

interface MyProfileFormProps {
  error: string | null;
  isLoading: boolean;
  isPatient: boolean;
  onSubmit: (
    request: MyProfileUpdateRequestDto,
  ) => Promise<MyProfileResponseDto | null>;
  profile: MyProfileResponseDto;
}

export function MyProfileForm({
  error,
  isLoading,
  isPatient,
  onSubmit,
  profile,
}: MyProfileFormProps) {
  const [email, setEmail] = useState(profile.email);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [birthDate, setBirthDate] = useState(profile.birthDate ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccess(false);

    const result = profileUpdateSchema.safeParse({
      email,
      firstName,
      lastName,
      birthDate,
    });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setFormError(
        fieldErrors.email?.[0] ??
        fieldErrors.firstName?.[0] ??
        fieldErrors.lastName?.[0] ??
        'Revisa los datos del perfil.',
      );
      return;
    }

    const request: MyProfileUpdateRequestDto = {};
    if (result.data.email !== profile.email) request.email = result.data.email;
    if (result.data.firstName !== profile.firstName) {
      request.firstName = result.data.firstName;
    }
    if (result.data.lastName !== profile.lastName) {
      request.lastName = result.data.lastName;
    }
    if (isPatient && birthDate && birthDate !== profile.birthDate) {
      request.birthDate = birthDate;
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
          Edita tu perfil
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          Solo puedes modificar los datos de tu propia cuenta.
          {isPatient
            ? ' Como paciente, también puedes actualizar tu fecha de nacimiento.'
            : ''}
        </p>
      </div>
      {(error || formError) && (
        <FeedbackMessage tone="error">{formError ?? error ?? ''}</FeedbackMessage>
      )}
      {success && (
        <FeedbackMessage tone="success">
          Tu perfil se actualizó correctamente.
        </FeedbackMessage>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <UserField
          id="firstName"
          label="Nombre"
          onChange={setFirstName}
          value={firstName}
          inputProps={{ autoComplete: 'given-name', maxLength: 100, required: true }}
        />
        <UserField
          id="lastName"
          label="Apellido"
          onChange={setLastName}
          value={lastName}
          inputProps={{ autoComplete: 'family-name', maxLength: 100, required: true }}
        />
        <UserField
          id="email"
          label="Correo electrónico"
          onChange={setEmail}
          value={email}
          helperText="Si lo cambias, usa el nuevo correo en tu próximo inicio de sesión."
          inputProps={{
            autoComplete: 'email',
            maxLength: 254,
            required: true,
            type: 'email',
          }}
        />
        {isPatient && profile.birthDate !== null && (
          <UserField
            id="birthDate"
            label="Fecha de nacimiento"
            onChange={setBirthDate}
            value={birthDate}
            inputProps={{
              max: new Date().toISOString().slice(0, 10),
              required: true,
              type: 'date',
            }}
          />
        )}
      </div>
      {isPatient && profile.birthDate === null && (
        <p className="text-sm leading-6 text-on-surface-variant">
          Aún no tienes un perfil de paciente registrado.{' '}
          <Link className="font-semibold text-primary" to="/patients/register">
            Completar registro
          </Link>
          {' '}para agregar tu fecha de nacimiento.
        </p>
      )}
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
