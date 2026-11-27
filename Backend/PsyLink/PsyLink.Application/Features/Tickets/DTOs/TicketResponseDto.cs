using System.Text.Json.Serialization;
using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Features.Tickets.DTOs;

/// <summary>Ticket de solicitud o aprobación de tenant.</summary>
public sealed record TicketResponseDto(
    [property: JsonPropertyName("ticket_id")] Guid TicketId,
    [property: JsonPropertyName("user_id")] Guid UserId,
    [property: JsonPropertyName("tenant_id")] Guid? TenantId,
    [property: JsonPropertyName("created_at")] DateTimeOffset CreatedAt,
    [property: JsonPropertyName("closed_at")] DateTimeOffset? ClosedAt,
    [property: JsonPropertyName("estado_ticket")] TicketStatus Status,
    [property: JsonPropertyName("admin_id")] Guid? AdminId,
    [property: JsonPropertyName("detalles")] string Details);
