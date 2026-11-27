using System.Text.Json.Serialization;
using PsyLink.Application.Features.Users.DTOs;

namespace PsyLink.Application.Features.Tenants.DTOs;

public sealed record TenantResponseDto(
    Guid TenantId,
    string Name,
    string? Email,
    string? Rtn,
    PhoneNumberResponseDto? Phone,
    bool Active,
    [property: JsonPropertyName("link_token")]
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    string? LinkToken = null,
    [property: JsonPropertyName("link_token_valid_from")]
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    DateTimeOffset? LinkTokenValidFrom = null,
    [property: JsonPropertyName("link_token_valid_to")]
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    DateTimeOffset? LinkTokenValidTo = null);
