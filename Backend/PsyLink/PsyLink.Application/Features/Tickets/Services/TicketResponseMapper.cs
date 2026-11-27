using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Features.Tickets.Services;

internal static class TicketResponseMapper
{
    public static TicketResponseDto ToResponse(Ticket ticket) =>
        new(
            ticket.TicketId,
            ticket.UserId,
            ticket.TenantId,
            ticket.CreatedAt,
            ticket.ClosedAt,
            ticket.Status,
            ticket.AdminId,
            ticket.Details);
}
