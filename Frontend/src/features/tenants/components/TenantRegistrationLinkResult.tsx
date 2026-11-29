import { Link } from 'react-router-dom';
import type { TenantRegistrationLinkResponseDto } from '../types/tenants';

interface TenantRegistrationLinkResultProps {
  link: TenantRegistrationLinkResponseDto;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es-HN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function TenantRegistrationLinkResult({
  link,
}: TenantRegistrationLinkResultProps) {
  return (
    <div className="rounded-xl bg-surface-container-low p-5">
      <p className="font-semibold text-on-surface">{link.tenantName}</p>
      <p className="mt-2 break-all text-sm text-on-surface-variant">{link.link_token}</p>
      <p className="mt-2 text-xs text-on-surface-variant">
        Vigente desde {formatDate(link.validFrom)} hasta {formatDate(link.validTo)}
      </p>
      <span
        className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
          link.isValid
            ? 'bg-primary-fixed text-on-primary-fixed'
            : 'bg-secondary-fixed text-on-secondary-fixed'
        }`}
      >
        {link.isValid ? 'Código vigente' : 'Código no vigente'}
      </span>
      <Link
        className="mt-4 block break-all text-sm font-semibold text-primary underline-offset-4 hover:underline"
        to={`/tenants/registration-links/${encodeURIComponent(link.link_token)}`}
      >
        Consultar estado del código
      </Link>
    </div>
  );
}
