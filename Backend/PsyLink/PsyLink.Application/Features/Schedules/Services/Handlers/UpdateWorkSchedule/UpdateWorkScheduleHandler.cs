using FluentValidation;
using MediatR;
using PsyLink.Application.Features.Schedules.DTOs;
using PsyLink.Application.Features.Schedules.Services.Commands;
using PsyLink.Application.Features.Schedules.Services.Handlers.CreateWorkSchedule;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Schedules.Services.Handlers.UpdateWorkSchedule;

public sealed class UpdateWorkScheduleHandler(
    IWorkScheduleRepository workScheduleRepository,
    IPsychologistRepository psychologistRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<UpdateWorkScheduleCommand, ScheduleResponseDto>
{
    public async Task<ScheduleResponseDto> Handle(
        UpdateWorkScheduleCommand request,
        CancellationToken cancellationToken)
    {
        Guid tenantScope;
        if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            tenantScope = AdminTenantScope.Resolve(currentUser)
                ?? throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "El token administrativo no contiene una empresa autorizada.");
        }
        else if (currentUser.RoleName == RoleNames.Psychologist &&
                 currentUser.UserId != Guid.Empty &&
                 currentUser.TenantId is Guid psychologistTenant &&
                 psychologistTenant != Guid.Empty)
        {
            tenantScope = psychologistTenant;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La operación requiere el rol ADMIN, SUPER_ADMIN o PSYCHOLOGIST.");
        }

        var schedule = await workScheduleRepository.GetByIdForTenantAsync(
                request.ScheduleId,
                tenantScope,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el horario {request.ScheduleId}.");
        var tenantId = schedule.TenantId;

        if (currentUser.RoleName == RoleNames.Psychologist)
        {
            var ownPsychologist = await psychologistRepository.GetByUserIdForTenantAsync(
                    currentUser.UserId,
                    tenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    "No se encontró el perfil de psicólogo autenticado.");
            if (schedule.PsychologistId != ownPsychologist.PsychologistId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "Un psicólogo solo puede editar sus propios horarios.");
            }
        }

        var overlapping = await workScheduleRepository.GetOverlappingAsync(
            schedule.PsychologistId,
            tenantId,
            (PsyLink.Domain.Clinical.WeekDay)(int)request.Schedule.WeekDay,
            request.Schedule.StartsAt,
            request.Schedule.EndsAt,
            schedule.ScheduleId,
            cancellationToken);
        if (overlapping.Count > 0)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El horario se traslapa con otro bloque del psicólogo.");
        }

        schedule.Update(
            (PsyLink.Domain.Clinical.WeekDay)(int)request.Schedule.WeekDay,
            request.Schedule.StartsAt,
            request.Schedule.EndsAt);

        if (!await workScheduleRepository.UpdateIfNoOverlapAsync(schedule, cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El horario se traslapa con otro bloque del psicólogo.");
        }

        return CreateWorkScheduleHandler.ToResponse(schedule);
    }

}
