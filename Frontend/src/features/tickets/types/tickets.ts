export type TicketStatus = 'EnRevision' | 'Aprobado' | 'Denegado';

export interface TicketResponseDto {
  ticket_id: string;
  user_id: string;
  tenant_id: string | null;
  created_at: string;
  closed_at: string | null;
  estado_ticket: TicketStatus;
  admin_id: string | null;
  detalles: string;
}

export interface CreateTicketRequestDto {
  tenant_id: string;
  detalles: string;
}

export interface ReviewTicketRequestDto {
  estado_ticket: TicketStatus;
  detalles: string;
}
