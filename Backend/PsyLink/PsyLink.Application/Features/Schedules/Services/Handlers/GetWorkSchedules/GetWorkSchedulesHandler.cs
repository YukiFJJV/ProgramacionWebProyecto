using MediatR;
using PsyLink.Application.Features.Schedules.DTOs;
using PsyLink.Application.Features.Schedules.Services;
using PsyLink.Application.Features.Schedules.Services.Handlers.CreateWorkSchedule;
using PsyLink.Application.Features.Schedules.Services.Queries;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Schedules.Services.Handlers.GetWorkSchedules;

public sealed class GetWorkSchedulesHandler(
    IPsychologistRepository psychologistRepository,
    IWorkScheduleRepository workScheduleRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetWorkSchedulesQuery, IReadOnlyList<ScheduleResponseDto>>
{
    public async Task<IReadOnlyList<ScheduleResponseDto>> Handle(
        GetWorkSchedulesQuery request,
        CancellationToken cancellationToken)
    {
        Guid tenantId;
        if (currentUser.RoleName == RoleNames.Psychologist)
        {
            var (_, psychologistTenantId) =
                await PsychologistScheduleAccess.GetOwnPsychologistAsync(
                    psychologistRepository,
                    currentUser,
                    request.PsychologistId,
                    cancellationToken);
            tenantId = psychologistTenantId;
        }
        else if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            var scope = AdminTenantScope.Resolve(currentUser);
            var psychologist = await psychologistRepository.GetByIdForTenantAsync(
                    request.PsychologistId,
                    scope,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    $"No se encontró el psicólogo {request.PsychologistId}.");
            tenantId = psychologist.TenantId;
        }
        else if (currentUser.RoleName is RoleNames.User or RoleNames.Patient &&
                 currentUser.TenantId is Guid scopedTenantId &&
                 scopedTenantId != Guid.Empty)
        {
            _ = await psychologistRepository.GetByIdForTenantAsync(
                    request.PsychologistId,
                    scopedTenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    $"No se encontró el psicólogo {request.PsychologistId}.");
            tenantId = scopedTenantId;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La operación requiere un usuario, paciente, psicólogo o administrador autenticado con un tenant válido.");
        }

        var schedules = await workScheduleRepository.GetByPsychologistAsync(
            request.PsychologistId,
            tenantId,
            cancellationToken);
        return schedules.Select(CreateWorkScheduleHandler.ToResponse).ToList();
    }
}
