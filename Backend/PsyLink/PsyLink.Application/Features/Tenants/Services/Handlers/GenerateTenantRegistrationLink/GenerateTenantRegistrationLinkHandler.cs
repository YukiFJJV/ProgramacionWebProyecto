using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Tenants.DTOs;
using PsyLink.Application.Features.Tenants.Services.Commands;
using PsyLink.Application.Features.Tenants.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tenants.Services.Handlers.GenerateTenantRegistrationLink;

public sealed class GenerateTenantRegistrationLinkHandler(
    ITenantRepository tenantRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GenerateTenantRegistrationLinkCommand, TenantRegistrationLinkResponseDto>
{
    public async Task<TenantRegistrationLinkResponseDto> Handle(
        GenerateTenantRegistrationLinkCommand request,
        CancellationToken cancellationToken)
    {
        if (currentUser.RoleName != RoleNames.Admin &&
            currentUser.RoleName != RoleNames.SuperAdmin)
        {
            throw new ForbiddenException("La operación requiere el rol ADMIN o SUPER_ADMIN.");
        }

        if (currentUser.RoleName == RoleNames.Admin &&
            currentUser.TenantId != request.TenantId)
        {
            throw new ForbiddenException("Solo puede generar enlaces para su empresa.");
        }

        var tenant = await tenantRepository.GetByIdAsync(request.TenantId, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la empresa {request.TenantId}.");

        var linkToken = await TenantRegistrationLinkToken.GenerateUniqueAsync(
            tenant.Name,
            tenantRepository,
            cancellationToken);
        var validFrom = request.ValidFrom.ToUniversalTime();
        var validTo = request.ValidTo.ToUniversalTime();
        tenant.LinkToken = linkToken;
        tenant.LinkTokenValidFrom = validFrom;
        tenant.LinkTokenValidTo = validTo;

        await tenantRepository.UpdateAsync(tenant, cancellationToken);

        return new TenantRegistrationLinkResponseDto(
            tenant.TenantId,
            tenant.Name,
            linkToken,
            validFrom,
            validTo,
            tenant.GetRegistrationLinkStatus(DateTimeOffset.UtcNow) ==
                TenantRegistrationLinkStatus.Valid);
    }
}
