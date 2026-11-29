import { useAuth } from '../../../shared/auth/AuthContext';
import type { TenantRegistrationLinkLookupDto } from '../types/tenants';

interface TenantRegistrationLinkStatusProps {
  link: TenantRegistrationLinkLookupDto;
}

function formatDate(value: string | null): string {
  if (!value) {
    return 'No configurada';
  }

  return new Intl.DateTimeFormat('es-HN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function TenantRegistrationLinkStatus({
  link,
}: TenantRegistrationLinkStatusProps) {
  const { role } = useAuth();

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-3">
        <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
          {link.isValid ? 'verified_user' : 'lock'}
        </span>
        <div>
          <h2 className="font-editorial text-2xl tracking-tight">{link.tenantName}</h2>
          {role === 'SUPER_ADMIN' && (
            <p className="mt-2 break-all text-sm text-on-surface-variant">
              ID de empresa: {link.tenantId}
            </p>
          )}
        </div>
      </div>
      <span
        className={`mt-5 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
          link.isValid
            ? 'bg-primary-fixed text-on-primary-fixed'
            : 'bg-secondary-fixed text-on-secondary-fixed'
        }`}
      >
        {link.isValid ? 'Código vigente' : 'Código no vigente'}
      </span>
      <dl className="mt-5 grid gap-4 rounded-xl bg-surface-container-low p-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Vigente desde</dt>
          <dd className="mt-1 text-sm text-on-surface">{formatDate(link.validFrom)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Vigente hasta</dt>
          <dd className="mt-1 text-sm text-on-surface">{formatDate(link.validTo)}</dd>
        </div>
      </dl>
      {!link.isValid && link.message && (
        <p className="mt-5 rounded-lg bg-secondary-fixed px-4 py-3 text-sm text-on-secondary-fixed">
          {link.message}
        </p>
      )}
    </section>
  );
}
