import { Link, useNavigate } from 'react-router-dom';
import { TicketLookupForm } from '../components';
import { useAuth } from '../../../shared/auth/AuthContext';

export function TicketLookupPage() {
  const { role } = useAuth();
  const navigate = useNavigate();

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
            Seguimiento confidencial
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Consultar ticket
          </h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-on-surface-variant">
            Ingresa el ID del ticket. Los usuarios solo pueden consultar sus propias solicitudes; los administradores también pueden revisarlas.
          </p>
          <TicketLookupForm
            onLookup={(ticketId) => navigate(`/tickets/${encodeURIComponent(ticketId)}`)}
          />
          {role === 'USER' && (
            <Link
              className="mt-5 inline-flex rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/tickets/create"
            >
              Crear una solicitud
            </Link>
          )}
        </section>
      </div>
    </main>
  );
}
