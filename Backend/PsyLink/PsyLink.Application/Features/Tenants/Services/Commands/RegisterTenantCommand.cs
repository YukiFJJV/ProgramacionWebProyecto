using MediatR;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Features.Tenants.DTOs;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tenants.Services.Commands;

[Authorize(RoleNames.User, RoleNames.Admin, RoleNames.SuperAdmin)]
public record RegisterTenantCommand(
    string Name,
    string? Email,
    string? PhoneNumber,
    string? Rtn) : ICommand<TenantResponseDto>;
