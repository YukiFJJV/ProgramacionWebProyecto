using MediatR;
using PsyLink.Application.Features.Tenants.DTOs;

namespace PsyLink.Application.Features.Tenants.Services.Queries;

public record GetTenantRegistrationLinkQuery(string LinkToken)
    : IRequest<TenantRegistrationLinkLookupDto>;
