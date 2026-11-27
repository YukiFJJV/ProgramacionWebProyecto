using System.Text.Json.Serialization;

namespace PsyLink.Application.Features.Tenants.DTOs;

public sealed record TenantRegistrationLinkResponseDto(
    Guid TenantId,
    string TenantName,
    [property: JsonPropertyName("link_token")] string LinkToken,
    DateTimeOffset ValidFrom,
    DateTimeOffset ValidTo,
    bool IsValid);
