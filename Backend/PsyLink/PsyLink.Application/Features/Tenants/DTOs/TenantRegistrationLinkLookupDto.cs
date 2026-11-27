using System.Text.Json.Serialization;

namespace PsyLink.Application.Features.Tenants.DTOs;

public sealed record TenantRegistrationLinkLookupDto(
    Guid TenantId,
    string TenantName,
    DateTimeOffset? ValidFrom,
    DateTimeOffset? ValidTo,
    bool IsValid,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    string? Message);
