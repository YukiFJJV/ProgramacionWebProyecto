using System.Text.Json.Serialization;

namespace PsyLink.Application.Features.Tickets.DTOs;

/// <summary>Datos para solicitar la aprobación de un tenant.</summary>
public sealed record CreateTicketRequestDto
{
    [JsonPropertyName("tenant_id")]
    public Guid TenantId { get; init; }

    [JsonPropertyName("detalles")]
    public string Details { get; init; } = string.Empty;
}
