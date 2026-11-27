using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Schedules.Services;

internal static class PsychologistScheduleAccess
{
    public static async Task<(Psychologist Psychologist, Guid TenantId)> GetOwnPsychologistAsync(
        IPsychologistRepository psychologistRepository,
        ICurrentUserService currentUser,
        Guid requestedPsychologistId,
        CancellationToken cancellationToken)
    {
        if (!currentUser.IsAuthenticated ||
            currentUser.RoleName != RoleNames.Psychologist ||
            currentUser.UserId == Guid.Empty ||
            currentUser.TenantId is not Guid tenantId ||
            tenantId == Guid.Empty)
        {
            throw new ForbiddenException(
                "El token autenticado no contiene la identidad válida de un psicólogo.");
        }

        var psychologist = await psychologistRepository.GetByUserIdForTenantAsync(
                currentUser.UserId,
                tenantId,
                cancellationToken)
            ?? throw new NotFoundException(
                "No se encontró un perfil de psicólogo asociado al usuario autenticado.");

        if (psychologist.PsychologistId != requestedPsychologistId)
        {
            throw new ForbiddenException(
                "Un psicólogo solo puede gestionar su propio horario.");
        }

        return (psychologist, tenantId);
    }
}
