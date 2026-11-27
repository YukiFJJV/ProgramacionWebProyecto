using System.Text.Json.Serialization;
using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Features.Tickets.DTOs;

/// <summary>Estado y observaciones de la revisión administrativa de un ticket.</summary>
public sealed record ReviewTicketRequestDto
{
    [JsonPropertyName("estado_ticket")]
    public TicketStatus? Status { get; init; }

    [JsonPropertyName("detalles")]
    public string Details { get; init; } = string.Empty;
}
