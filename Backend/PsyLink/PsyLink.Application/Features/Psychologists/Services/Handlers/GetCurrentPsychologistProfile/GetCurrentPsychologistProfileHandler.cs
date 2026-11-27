using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Psychologists.Services.Handlers.GetCurrentPsychologistProfile;

public sealed class GetCurrentPsychologistProfileHandler(
    IPsychologistRepository psychologistRepository,
    IWorkScheduleRepository workScheduleRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetCurrentPsychologistProfileQuery, PsychologistDetailResponseDto>
{
    public async Task<PsychologistDetailResponseDto> Handle(
        GetCurrentPsychologistProfileQuery request,
        CancellationToken cancellationToken)
    {
        if (!currentUser.IsAuthenticated)
        {
            throw new UnauthenticatedException("Se requiere un usuario autenticado.");
        }

        if (currentUser.RoleName != RoleNames.Psychologist)
        {
            throw new ForbiddenException("La consulta del perfil propio requiere el rol PSYCHOLOGIST.");
        }

        if (currentUser.UserId == Guid.Empty ||
            currentUser.TenantId is not Guid tenantId ||
            tenantId == Guid.Empty)
        {
            throw new ForbiddenException(
                "El token autenticado no contiene un UserId y TenantId válidos.");
        }

        var psychologist = await psychologistRepository.GetByUserIdForTenantAsync(
                currentUser.UserId,
                tenantId,
                cancellationToken)
            ?? throw new NotFoundException(
                "No se encontró un perfil de psicólogo asociado al usuario autenticado.");

        if (!psychologist.User.Active)
        {
            throw new NotFoundException(
                "No se encontró un perfil de psicólogo asociado al usuario autenticado.");
        }

        var schedules = await workScheduleRepository.GetByPsychologistAsync(
            psychologist.PsychologistId,
            tenantId,
            cancellationToken);

        return PsychologistProfileResponseMapper.ToResponse(psychologist, schedules);
    }
}
