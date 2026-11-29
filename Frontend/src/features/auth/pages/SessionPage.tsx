import { Navigate } from 'react-router-dom';
import { SessionSummary } from '../components';
import { useAuth } from '../../../shared/auth/AuthContext';

export function SessionPage() {
  const { user, signOut } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-on-background">
      <section className="w-full max-w-[480px] rounded-2xl bg-surface-container-lowest p-7 shadow-organic sm:p-10">
        <div className="mb-10 flex items-center gap-3">
          <span className="material-symbols-outlined text-[26px] text-primary" aria-hidden="true">
            spa
          </span>
          <span className="text-lg font-semibold text-primary">PsyLink</span>
        </div>
        <SessionSummary user={user} onSignOut={signOut} />
      </section>
    </main>
  );
}
