import { Link } from 'react-router-dom';
import type { UserResponseDto } from '../types/users';

interface UsersTableProps {
  users: UserResponseDto[];
}

function getPhoneNumbers(user: UserResponseDto): string[] {
  if (user.phones.length > 0) {
    return user.phones.map((phone) => phone.phoneNumber);
  }

  return user.phone ? [user.phone.phoneNumber] : [];
}

export function UsersTable({ users }: UsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-low p-8 text-center">
        <p className="font-semibold text-on-surface">No hay usuarios para mostrar.</p>
        <p className="mt-2 text-sm text-on-surface-variant">
          Prueba otra búsqueda o ajusta los filtros.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-surface-container-lowest shadow-sm">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-surface-container-low text-xs uppercase tracking-wide text-on-surface-variant">
          <tr>
            <th className="px-5 py-4 font-semibold" scope="col">Usuario</th>
            <th className="px-5 py-4 font-semibold" scope="col">Correo</th>
            <th className="px-5 py-4 font-semibold" scope="col">Teléfono</th>
            <th className="px-5 py-4 font-semibold" scope="col">Rol</th>
            <th className="px-5 py-4 font-semibold" scope="col">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/40">
          {users.map((user) => {
            const phoneNumbers = getPhoneNumbers(user);

            return (
              <tr className="text-on-surface" key={user.userId}>
                <td className="px-5 py-4 font-semibold">
                  {user.firstName} {user.lastName}
                </td>
                <td className="px-5 py-4">{user.email}</td>
                <td className="px-5 py-4">
                  {phoneNumbers.length > 0 ? phoneNumbers.join(', ') : '—'}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed">
                    {user.role.name}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <Link
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                    to={`/users/${user.userId}`}
                  >
                    Ver detalle
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
