using MediatR;
using PsyLink.Application.Features.Tenants.DTOs;

namespace PsyLink.Application.Features.Tenants.Services.Commands;

public record GenerateTenantRegistrationLinkCommand(
    Guid TenantId,
    DateTimeOffset ValidFrom,
    DateTimeOffset ValidTo) : ICommand<TenantRegistrationLinkResponseDto>;
