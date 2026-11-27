using MediatR;
using PsyLink.Application.Features.Schedules.DTOs;
using PsyLink.Application.Features.Schedules.Services;
using PsyLink.Application.Features.Schedules.Services.Handlers.CreateWorkSchedule;
using PsyLink.Application.Features.Schedules.Services.Queries;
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
        var tenantId = currentUser.TenantId;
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
        else if ((currentUser.RoleName == RoleNames.Admin ||
                  currentUser.RoleName == RoleNames.Patient) &&
                 tenantId is Guid scopedTenantId &&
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
                "La operación requiere el rol ADMIN, PATIENT o PSYCHOLOGIST con un tenant válido.");
        }

        var schedules = await workScheduleRepository.GetByPsychologistAsync(
            request.PsychologistId,
            tenantId.Value,
            cancellationToken);
        return schedules.Select(CreateWorkScheduleHandler.ToResponse).ToList();
    }
}
