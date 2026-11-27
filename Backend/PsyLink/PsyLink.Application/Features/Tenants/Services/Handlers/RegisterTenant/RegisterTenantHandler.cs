using FluentValidation;
using FluentValidation.Results;
using MediatR;
using PsyLink.Application.Features.Tenants.DTOs;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Tenants.Services.Commands;
using PsyLink.Application.Features.Tenants.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tenants.Services.Handlers.RegisterTenant;

public sealed class RegisterTenantHandler(
    ITenantRepository tenantRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<RegisterTenantCommand, TenantResponseDto>
{
    private const string LinkTokenRandomCharacters = "abcdefghijklmnopqrstuvwxyz0123456789";
    private const int LinkTokenRandomLength = 10;

    public async Task<TenantResponseDto> Handle(
        RegisterTenantCommand request,
        CancellationToken cancellationToken)
    {
        if (!currentUser.IsAuthenticated ||
            currentUser.RoleName is not (RoleNames.User or RoleNames.Admin or RoleNames.SuperAdmin))
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La operación requiere un usuario o administrador autenticado.");
        }

        if (await tenantRepository.ExistsByNameAsync(request.Name, cancellationToken: cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.ConflictException(
                "Ya existe una empresa con ese nombre.");
        }

        if (!string.IsNullOrWhiteSpace(request.Rtn) &&
            await tenantRepository.ExistsByRtnAsync(request.Rtn, cancellationToken: cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.ConflictException(
                "Ya existe una empresa con ese RTN.");
        }

        var phone = string.IsNullOrWhiteSpace(request.PhoneNumber)
            ? null
            : new PhoneNumber
            {
                PhoneId = Guid.NewGuid(),
                Number = request.PhoneNumber.Trim()
            };
        var linkTokenValidFrom = DateTimeOffset.UtcNow;
        var tenant = new Tenant
        {
            TenantId = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim(),
            Rtn = string.IsNullOrWhiteSpace(request.Rtn) ? null : request.Rtn.Trim(),
            LinkToken = await TenantRegistrationLinkToken.GenerateUniqueAsync(
                request.Name,
                tenantRepository,
                cancellationToken),
            LinkTokenValidFrom = linkTokenValidFrom,
            LinkTokenValidTo = linkTokenValidFrom.AddDays(30),
            PhoneId = phone?.PhoneId,
            Phone = phone,
            Active = currentUser.RoleName != RoleNames.User
        };

        await tenantRepository.AddAsync(tenant, cancellationToken);

        return new TenantResponseDto(
            tenant.TenantId,
            tenant.Name,
            tenant.Email,
            tenant.Rtn,
            tenant.Phone is null
                ? null
                : new PhoneNumberResponseDto
                {
                    PhoneId = tenant.Phone.PhoneId,
                    PhoneNumber = tenant.Phone.Number
                },
            tenant.Active,
            tenant.LinkToken,
            tenant.LinkTokenValidFrom,
            tenant.LinkTokenValidTo);
    }
}
