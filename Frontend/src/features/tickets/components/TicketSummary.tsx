import { useAuth } from '../../../shared/auth/AuthContext';
import type { TicketResponseDto, TicketStatus } from '../types/tickets';

interface TicketSummaryProps {
  ticket: TicketResponseDto;
}

const statusLabels: Record<TicketStatus, string> = {
  EnRevision: 'En revisión',
  Aprobado: 'Aprobado',
  Denegado: 'Denegado',
};

const statusStyles: Record<TicketStatus, string> = {
  EnRevision: 'bg-secondary-fixed text-on-secondary-fixed',
  Aprobado: 'bg-primary-fixed text-on-primary-fixed',
  Denegado: 'bg-error-container text-on-error-container',
};

function formatDate(value: string | null): string {
  if (!value) {
    return 'Sin cerrar';
  }

  return new Intl.DateTimeFormat('es-HN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function TicketSummary({ ticket }: TicketSummaryProps) {
  const { role } = useAuth();

  return (
    <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Solicitud de aprobación
          </p>
          <h2 className="mt-2 font-editorial text-2xl tracking-tight">
            Detalle del ticket
          </h2>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[ticket.estado_ticket]}`}>
          {statusLabels[ticket.estado_ticket]}
        </span>
      </div>

      <dl className="mt-6 grid gap-4 rounded-xl bg-surface-container-low p-5 sm:grid-cols-2">
        {role === 'SUPER_ADMIN' && (
          <>
            <div>
              <dt className="text-xs font-semibold uppercase text-on-surface-variant">ID del ticket</dt>
              <dd className="mt-1 break-all text-sm text-on-surface">{ticket.ticket_id}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-on-surface-variant">ID del solicitante</dt>
              <dd className="mt-1 break-all text-sm text-on-surface">{ticket.user_id}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-on-surface-variant">ID de empresa</dt>
              <dd className="mt-1 break-all text-sm text-on-surface">{ticket.tenant_id ?? 'No asociado'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-on-surface-variant">ID del administrador</dt>
              <dd className="mt-1 break-all text-sm text-on-surface">{ticket.admin_id ?? 'Sin asignar'}</dd>
            </div>
          </>
        )}
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Creado</dt>
          <dd className="mt-1 text-sm text-on-surface">{formatDate(ticket.created_at)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-on-surface-variant">Cerrado</dt>
          <dd className="mt-1 text-sm text-on-surface">{formatDate(ticket.closed_at)}</dd>
        </div>
      </dl>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-on-surface">Detalles</h3>
        <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-surface-container-low p-5 text-sm leading-6 text-on-surface-variant">
          {ticket.detalles}
        </p>
      </div>
    </section>
  );
}
