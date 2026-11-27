using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Tenants.DTOs;
using PsyLink.Application.Features.Tenants.Services;
using PsyLink.Application.Features.Tenants.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tenants.Services.Handlers.GetTenantRegistrationLink;

public sealed class GetTenantRegistrationLinkHandler(ITenantRepository tenantRepository)
    : IRequestHandler<GetTenantRegistrationLinkQuery, TenantRegistrationLinkLookupDto>
{
    public async Task<TenantRegistrationLinkLookupDto> Handle(
        GetTenantRegistrationLinkQuery request,
        CancellationToken cancellationToken)
    {
        var tenant = await tenantRepository.GetByLinkTokenAsync(
                request.LinkToken,
                cancellationToken)
            ?? throw new NotFoundException("No se encontró un enlace de registro con ese token.");
        var status = tenant.GetRegistrationLinkStatus(DateTimeOffset.UtcNow);

        return new TenantRegistrationLinkLookupDto(
            tenant.TenantId,
            tenant.Name,
            tenant.LinkTokenValidFrom,
            tenant.LinkTokenValidTo,
            status == TenantRegistrationLinkStatus.Valid,
            TenantRegistrationLinkStatusMessages.GetMessage(status));
    }
}
