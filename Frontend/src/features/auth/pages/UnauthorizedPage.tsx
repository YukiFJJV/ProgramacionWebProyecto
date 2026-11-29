import { Link } from 'react-router-dom';

export function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div className="max-w-md rounded-2xl bg-surface-container-lowest p-8 shadow-organic">
        <span className="material-symbols-outlined text-[24px] text-secondary" aria-hidden="true">
          lock
        </span>
        <h1 className="mt-4 font-editorial text-3xl tracking-tight">Acceso no autorizado</h1>
        <p className="mt-3 text-sm leading-6 text-on-surface-variant">
          Tu rol no tiene acceso a esta vista.
        </p>
        <Link
          className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
          to="/login"
        >
          Volver al inicio de sesión
        </Link>
      </div>
    </main>
  );
}
