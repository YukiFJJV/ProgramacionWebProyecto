namespace PsyLink.Application.Features.Tenants.DTOs;

public sealed record TenantRegistrationLinkRequestDto(
    DateTimeOffset ValidFrom,
    DateTimeOffset ValidTo);
