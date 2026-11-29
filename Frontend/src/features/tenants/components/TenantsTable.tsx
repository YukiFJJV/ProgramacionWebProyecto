import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import type { TenantResponseDto } from '../types/tenants';

interface TenantsTableProps {
  tenants: TenantResponseDto[];
}

export function TenantsTable({ tenants }: TenantsTableProps) {
  const { role } = useAuth();

  if (tenants.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center text-sm text-on-surface-variant">
        No hay empresas que coincidan con los filtros.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-surface-container-lowest shadow-sm">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-surface-container-low text-xs uppercase tracking-wide text-on-surface-variant">
          <tr>
            <th className="px-5 py-4 font-semibold">Empresa</th>
            <th className="px-5 py-4 font-semibold">Correo</th>
            <th className="px-5 py-4 font-semibold">RTN</th>
            <th className="px-5 py-4 font-semibold">Teléfono</th>
            <th className="px-5 py-4 font-semibold">Estado</th>
            <th className="px-5 py-4 font-semibold">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container-high">
          {tenants.map((tenant) => (
            <tr key={tenant.tenantId} className="text-on-surface">
              <td className="px-5 py-4">
                <span className="font-semibold">{tenant.name}</span>
                {role === 'SUPER_ADMIN' && (
                  <span className="mt-1 block max-w-48 truncate text-xs text-outline">
                    {tenant.tenantId}
                  </span>
                )}
              </td>
              <td className="px-5 py-4">{tenant.email ?? '—'}</td>
              <td className="px-5 py-4">{tenant.rtn ?? '—'}</td>
              <td className="px-5 py-4">{tenant.phone?.phoneNumber ?? '—'}</td>
              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    tenant.active
                      ? 'bg-primary-fixed text-on-primary-fixed'
                      : 'bg-secondary-fixed text-on-secondary-fixed'
                  }`}
                >
                  {tenant.active ? 'Activa' : 'Inactiva'}
                </span>
              </td>
              <td className="px-5 py-4">
                <Link
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                  to={`/tenants/${encodeURIComponent(tenant.tenantId)}`}
                >
                  Ver detalle
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
