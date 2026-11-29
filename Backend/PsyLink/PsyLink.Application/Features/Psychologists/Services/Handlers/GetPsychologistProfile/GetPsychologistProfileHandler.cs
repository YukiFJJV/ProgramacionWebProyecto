using MediatR;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Features.Psychologists.Services;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Psychologists.Services.Handlers.GetPsychologistProfile;

public sealed class GetPsychologistProfileHandler(
    IPsychologistRepository psychologistRepository,
    IWorkScheduleRepository workScheduleRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetPsychologistProfileQuery, PsychologistDetailResponseDto>
{
    public async Task<PsychologistDetailResponseDto> Handle(
        GetPsychologistProfileQuery request,
        CancellationToken cancellationToken)
    {
        Guid? tenantId;
        if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            tenantId = AdminTenantScope.Resolve(currentUser);
        }
        else if ((currentUser.RoleName is RoleNames.User or RoleNames.Patient or RoleNames.Psychologist) &&
                 currentUser.TenantId is Guid currentTenantId &&
                 currentTenantId != Guid.Empty)
        {
            tenantId = currentTenantId;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La consulta del perfil requiere un usuario, paciente, psicólogo o administrador autenticado.");
        }

        var psychologist = await psychologistRepository.GetByIdForTenantAsync(
                request.PsychologistId,
                tenantId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el psicólogo {request.PsychologistId}.");

        if (!psychologist.User.Active)
        {
            throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el psicólogo {request.PsychologistId}.");
        }

        var schedules = await workScheduleRepository.GetByPsychologistAsync(
            psychologist.PsychologistId,
            psychologist.TenantId,
            cancellationToken);

        return PsychologistProfileResponseMapper.ToResponse(psychologist, schedules);
    }
}
