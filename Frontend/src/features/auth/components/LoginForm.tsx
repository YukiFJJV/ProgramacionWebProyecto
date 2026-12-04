import { useState } from 'react';
import type { FormEvent } from 'react';
import type { LoginRequest } from '../types/auth';
import { loginSchema } from '../schemas/login.schema';
import { LoginInput } from './LoginInput';

interface LoginFormProps {
  error: string | null;
  isLoading: boolean;
  onSubmit: (request: LoginRequest) => Promise<boolean>;
}

export function LoginForm({ error, isLoading, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setValidationError(
        fieldErrors.email?.[0] ??
        fieldErrors.password?.[0] ??
        'Revisa los datos de inicio de sesión.',
      );
      return;
    }
    await onSubmit(result.data);
  }

  return (
    <form className="mt-9 space-y-5" onSubmit={handleSubmit}>
      <LoginInput
        autoComplete="email"
        id="email"
        label="Correo electrónico"
        onChange={setEmail}
        placeholder="nombre@empresa.com"
        type="email"
        value={email}
      />
      <LoginInput
        autoComplete="current-password"
        id="password"
        label="Contraseña"
        onChange={setPassword}
        type="password"
        value={password}
      />

      {error && (
        <p
          className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container"
          role="alert"
        >
          {error}
        </p>
      )}
      {validationError && (
        <p
          className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container"
          role="alert"
        >
          {validationError}
        </p>
      )}

      <button
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3.5 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? (
          <>
            <span className="material-symbols-outlined animate-spin text-[18px]" aria-hidden="true">
              progress_activity
            </span>
            Iniciando sesión…
          </>
        ) : (
          'Iniciar sesión'
        )}
      </button>
    </form>
  );
}
