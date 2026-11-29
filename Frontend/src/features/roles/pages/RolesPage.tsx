import { Link } from 'react-router-dom';
import { RolesFeedback, RolesList } from '../components';
import { useRoles } from '../hooks/useRoles';

export function RolesPage() {
  const { data: roles, error, isLoading, reload } = useRoles();

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1000px] space-y-7">
        <header>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/session"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_back
            </span>
            Volver a mi sesión
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Administración de acceso
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Roles asignables
          </h1>
          <p className="mt-2 text-sm text-on-surface-variant">
            Consulta los roles que puedes asignar desde tu empresa.
          </p>
        </header>

        {error && (
          <div className="space-y-3">
            <RolesFeedback>{error}</RolesFeedback>
            <button
              className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              onClick={reload}
              type="button"
            >
              Reintentar
            </button>
          </div>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl tracking-tight">Catálogo</h2>
            {roles && (
              <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold tabular-nums text-on-primary-fixed">
                {roles.length}
              </span>
            )}
          </div>
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Cargando roles…
            </p>
          )}
          {roles && <RolesList roles={roles} />}
        </section>
      </div>
    </main>
  );
}
