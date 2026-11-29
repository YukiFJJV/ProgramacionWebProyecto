import { Link } from 'react-router-dom';
import { createTenant } from '../api/tenantsApi';
import { TenantCreateForm } from '../components';
import { useTenantMutation } from '../hooks/useTenantMutation';
import { useAuth } from '../../../shared/auth/AuthContext';

export function TenantCreatePage() {
  const { role } = useAuth();
  const { execute, error, isLoading } = useTenantMutation(createTenant);

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background">
      <div className="mx-auto max-w-[720px]">
        <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/session">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a mi sesión
        </Link>
        <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Registro de empresa
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Registrar un tenant
          </h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-on-surface-variant">
            {role === 'USER'
              ? 'Tu empresa quedará pendiente de aprobación. Conserva el código de seguimiento que se mostrará al enviar la solicitud.'
              : 'Los registros de administrador se crean activos. Se generará un código de registro para incorporar usuarios.'}
          </p>
          <TenantCreateForm
            error={error}
            isLoading={isLoading}
            onSubmit={execute}
          />
        </section>
      </div>
    </main>
  );
}
