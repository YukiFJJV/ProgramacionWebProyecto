import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import type { TenantResponseDto } from '../types/tenants';

interface TenantSummaryProps {
  tenant: TenantResponseDto;
}

function formatDate(value: string | undefined): string {
  if (!value) {
    return 'No disponible';
  }

  return new Intl.DateTimeFormat('es-HN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function TenantSummary({ tenant }: TenantSummaryProps) {
  const { role } = useAuth();

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Empresa registrada
          </p>
          <h2 className="mt-2 font-editorial text-2xl tracking-tight">{tenant.name}</h2>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            tenant.active
              ? 'bg-primary-fixed text-on-primary-fixed'
              : 'bg-secondary-fixed text-on-secondary-fixed'
          }`}
        >
          {tenant.active ? 'Activa' : 'Pendiente de aprobación'}
        </span>
      </div>

      <dl className="mt-6 grid gap-4 rounded-xl bg-surface-container-low p-5 sm:grid-cols-2">
        {role === 'SUPER_ADMIN' && (
          <div>
            <dt className="text-xs font-semibold uppercase text-on-surface-variant">ID de empresa</dt>
            <dd className="mt-1 break-all text-sm text-on-surface">{tenant.tenantId}</dd>
          </div>
        )}
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Correo</dt>
          <dd className="mt-1 break-all text-sm text-on-surface">{tenant.email ?? 'No registrado'}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">RTN</dt>
          <dd className="mt-1 text-sm text-on-surface">{tenant.rtn ?? 'No registrado'}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Teléfono</dt>
          <dd className="mt-1 text-sm text-on-surface">
            {tenant.phone?.phoneNumber ?? 'No registrado'}
          </dd>
        </div>
      </dl>

      {tenant.link_token && (
        <div className="mt-5 rounded-xl bg-surface-container-low p-5">
          <p className="text-sm font-semibold text-on-surface">Código de registro</p>
          <p className="mt-2 break-all text-sm text-on-surface-variant">{tenant.link_token}</p>
          <p className="mt-2 text-xs text-on-surface-variant">
            Vigencia: {formatDate(tenant.link_token_valid_from)} – {formatDate(tenant.link_token_valid_to)}
          </p>
          <Link
            className="mt-4 inline-flex rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            to={`/tenants/registration-links/${encodeURIComponent(tenant.link_token)}`}
          >
            Verificar código
          </Link>
        </div>
      )}
    </section>
  );
}
