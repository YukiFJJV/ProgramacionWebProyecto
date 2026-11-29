import { useAuth } from '../../../shared/auth/AuthContext';
import type { RoleResponseDto } from '../types/roles';

interface RolesListProps {
  roles: RoleResponseDto[];
}

export function RolesList({ roles }: RolesListProps) {
  const { role: currentRole } = useAuth();

  if (roles.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-lowest p-8 text-center text-sm text-on-surface-variant">
        No hay roles asignables disponibles.
      </div>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {roles.map((role) => (
        <li
          className="rounded-xl bg-surface-container-lowest p-5 shadow-sm"
          key={role.roleId}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-on-surface">{role.name}</span>
            <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed">
              Asignable
            </span>
          </div>
          {currentRole === 'SUPER_ADMIN' && (
            <p className="mt-3 break-all text-xs text-outline">{role.roleId}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
