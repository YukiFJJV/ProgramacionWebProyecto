import { Link } from 'react-router-dom';
import { createTicket } from '../api/ticketsApi';
import { TicketCreateForm } from '../components';
import { useTicketMutation } from '../hooks/useTicketMutation';

export function TicketCreatePage() {
  const { execute, error, isLoading } = useTicketMutation(createTicket);

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background">
      <div className="mx-auto max-w-[720px]">
        <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/tickets">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a tickets
        </Link>
        <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Solicitud de aprobación
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Solicitar aprobación de empresa
          </h1>
          <p className="mb-7 mt-3 text-sm leading-6 text-on-surface-variant">
            El ticket debe referirse a un tenant pendiente de aprobación. Al enviarlo, podrás guardar su ID y consultar su estado.
          </p>
          <TicketCreateForm
            error={error}
            isLoading={isLoading}
            onSubmit={execute}
          />
        </section>
      </div>
    </main>
  );
}
