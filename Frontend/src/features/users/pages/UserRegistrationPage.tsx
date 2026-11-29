import { Link } from 'react-router-dom';
import { useState } from 'react';
import { createUser } from '../api/usersApi';
import { FeedbackMessage, UserCreateForm } from '../components';
import { useMutation } from '../hooks/useMutation';
import type {
  UserCreateRequestDto,
  UserResponseDto,
} from '../types/users';

export function UserRegistrationPage() {
  const { execute, error, isLoading } = useMutation(createUser);
  const [createdUser, setCreatedUser] = useState<UserResponseDto | null>(null);

  async function handleSubmit(request: UserCreateRequestDto) {
    const result = await execute(request);
    if (result) {
      setCreatedUser(result);
    }
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background">
      <div className="mx-auto max-w-[720px]">
        <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/login">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver al inicio de sesión
        </Link>
        <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-organic sm:p-9">
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Crear cuenta
            </p>
            <h1 className="font-editorial text-4xl tracking-tight">
              Comienza tu espacio PsyLink.
            </h1>
            <p className="mt-3 text-sm leading-6 text-on-surface-variant">
              Se creará una cuenta con el rol PATIENT por defecto. Si recibiste un código de afiliación,
              podrás asociarla a una empresa.
            </p>
          </div>

          {createdUser ? (
            <div className="space-y-5">
              <FeedbackMessage tone="success">
                {`Cuenta creada para ${createdUser.firstName} ${createdUser.lastName}.`}
              </FeedbackMessage>
              <div className="rounded-xl bg-surface-container-low p-5 text-sm">
                <p><span className="font-semibold">Correo:</span> {createdUser.email}</p>
                <p className="mt-2"><span className="font-semibold">Rol:</span> {createdUser.role.name}</p>
              </div>
              <Link
                className="inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
                to="/login"
              >
                Iniciar sesión
              </Link>
            </div>
          ) : (
            <UserCreateForm
              error={error}
              isLoading={isLoading}
              onSubmit={handleSubmit}
            />
          )}
        </section>
      </div>
    </main>
  );
}
