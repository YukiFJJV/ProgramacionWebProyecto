import { useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LoginBrandPanel, LoginForm } from '../components';
import { useLogin } from '../hooks/useLogin';
import type { LoginRequest } from '../types/auth';
import { useAuth } from '../../../shared/auth/AuthContext';

export function LoginPage() {
  const { isAuthenticated, role, signOut } = useAuth();
  const navigate = useNavigate();
  const { submit, isLoading, error } = useLogin();

  useEffect(() => {
    if (!isAuthenticated && role !== null) {
      signOut();
    }
  }, [isAuthenticated, role, signOut]);

  if (isAuthenticated) {
    return <Navigate to="/session" replace />;
  }

  async function handleSubmit(request: LoginRequest) {
    const succeeded = await submit(request);
    if (succeeded) {
      navigate('/session', { replace: true });
    }

    return succeeded;
  }

  return (
    <main className="min-h-screen bg-background text-on-background">
      <div className="mx-auto flex min-h-screen max-w-[1240px] items-center px-5 py-10 sm:px-8">
        <div className="grid w-full overflow-hidden rounded-2xl bg-surface-container-lowest shadow-organic lg:min-h-[690px] lg:grid-cols-[1.05fr_0.95fr]">
          <LoginBrandPanel />
          <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
            <div className="w-full max-w-[420px]">
              <div className="mb-10 flex items-center gap-3 lg:hidden">
                <span className="material-symbols-outlined text-[26px] text-primary" aria-hidden="true">
                  spa
                </span>
                <span className="text-lg font-semibold text-primary">PsyLink</span>
              </div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Tu espacio te espera
              </p>
              <h1 className="font-editorial text-4xl tracking-tight text-on-surface sm:text-[42px]">
                Qué bueno verte.
              </h1>
              <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                Ingresa tus datos para continuar con tu bienestar.
              </p>
              <LoginForm
                error={error}
                isLoading={isLoading}
                onSubmit={handleSubmit}
              />
              <p className="mt-6 text-center text-sm text-on-surface-variant">
                ¿Aún no tienes cuenta?{' '}
                <Link className="font-semibold text-primary underline-offset-4 hover:underline" to="/users/register">
                  Regístrate
                </Link>
              </p>
              <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-outline">
                <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                  lock
                </span>
                Tu acceso es personal y confidencial.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
