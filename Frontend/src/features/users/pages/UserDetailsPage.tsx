import { Link, Navigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { FeedbackMessage, UserUpdateForm } from '../components';
import { useMutation } from '../hooks/useMutation';
import { useUser } from '../hooks/useUser';
import { updateUser } from '../api/usersApi';
import type { UserUpdateRequestDto } from '../types/users';
import { useAuth } from '../../../shared/auth/AuthContext';

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function UserDetailsPage() {
  const { role } = useAuth();
  const { userId } = useParams<{ userId: string }>();
  const validUserId = userId && guidPattern.test(userId) ? userId : '';
  const { data: user, error, isLoading } = useUser(validUserId);
  const {
    execute,
    error: updateError,
    isLoading: isSaving,
  } = useMutation(updateUser);
  const [success, setSuccess] = useState(false);

  if (!validUserId) {
    return <Navigate to="/users" replace />;
  }

  async function handleUpdate(request: UserUpdateRequestDto) {
    setSuccess(false);
    const updatedUser = await execute(validUserId, request);
    setSuccess(updatedUser !== null);
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[900px] space-y-7">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/users">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a usuarios
        </Link>

        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Perfil de usuario
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            {user ? `${user.firstName} ${user.lastName}` : 'Detalle de usuario'}
          </h1>
        </header>

        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando perfil…
          </p>
        )}
        {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}

        {user && (
          <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-organic sm:p-8">
            <div className="mb-7 rounded-xl bg-surface-container-low p-5">
              <p className="break-all text-sm text-on-surface-variant">{user.email}</p>
              <p className="mt-2 text-sm text-on-surface-variant">
                Rol: <span className="font-semibold text-on-surface">{user.role.name}</span>
              </p>
              {role === 'SUPER_ADMIN' && (
                <>
                  <p className="mt-1 break-all text-xs text-outline">
                    ID de rol: {user.role.roleId}
                  </p>
                  <p className="mt-1 break-all text-xs text-outline">
                    ID de empresa: {user.tenantId}
                  </p>
                </>
              )}
            </div>
            <Link
              className="mb-7 inline-flex rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to={`/users/assign-tenant?userId=${encodeURIComponent(user.userId)}`}
            >
              Asignar a una empresa
            </Link>
            <UserUpdateForm
              error={updateError}
              isLoading={isSaving}
              onSubmit={handleUpdate}
              success={success}
              user={user}
            />
          </section>
        )}
      </div>
    </main>
  );
}
