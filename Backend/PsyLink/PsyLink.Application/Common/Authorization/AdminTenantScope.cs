using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Common.Authorization;

public static class AdminTenantScope
{
    public static bool IsAdministrator(ICurrentUserService currentUser) =>
        currentUser.IsAuthenticated &&
        currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin;

    public static Guid? Resolve(ICurrentUserService currentUser)
    {
        if (!currentUser.IsAuthenticated)
        {
            throw new ForbiddenException("Se requiere un usuario autenticado.");
        }

        if (currentUser.RoleName == RoleNames.SuperAdmin)
        {
            return null;
        }

        if (currentUser.RoleName == RoleNames.Admin &&
            currentUser.TenantId is Guid tenantId &&
            tenantId != Guid.Empty)
        {
            return tenantId;
        }

        throw new ForbiddenException(
            "La operación requiere un administrador de empresa o Super-Admin.");
    }
}
