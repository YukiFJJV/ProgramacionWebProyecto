import { Link } from 'react-router-dom';
import { useMutation } from '../hooks/useMutation';
import { assignUserToTenant } from '../api/usersApi';
import { AssignUserTenantForm } from '../components';

export function AssignUserTenantPage() {
  const { execute, error, isLoading } = useMutation(assignUserToTenant);

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background">
      <div className="mx-auto max-w-[640px]">
        <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/session">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a mi sesión
        </Link>
        <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-organic sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Administración de afiliaciones
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Afiliar usuario a empresa
          </h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-on-surface-variant">
            Afilia usuarios, pacientes o psicólogos a una empresa activa. El administrador de
            empresa solo puede asignarlos a su propia empresa.
          </p>
          <AssignUserTenantForm
            error={error}
            isLoading={isLoading}
            onSubmit={execute}
          />
        </section>
      </div>
    </main>
  );
}
