using MediatR;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Queries;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Services.Handlers.GetAssignableRoles;

public sealed class GetAssignableRolesHandler(
    IUserRepository userRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetAssignableRolesQuery, IReadOnlyList<RoleResponseDto>>
{
    public async Task<IReadOnlyList<RoleResponseDto>> Handle(
        GetAssignableRolesQuery request,
        CancellationToken cancellationToken)
    {
        _ = AdminTenantScope.Resolve(currentUser);

        var roles = await userRepository.GetAssignableRolesAsync(cancellationToken);
        return roles
            .Where(role => role.Name is
                RoleNames.User or RoleNames.Patient or RoleNames.Psychologist)
            .Select(role => new RoleResponseDto
            {
                RoleId = role.RoleId,
                Name = role.Name
            })
            .ToList();
    }
}
