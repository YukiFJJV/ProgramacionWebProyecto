using FluentValidation;
using MediatR;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Features.Appointments;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services.Commands;
using PsyLink.Application.Features.Appointments.Services.Handlers.CreateAppointment;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Appointments.Services.Handlers.RescheduleAppointment;

public sealed class RescheduleAppointmentHandler(
    IAppointmentRepository appointmentRepository,
    IPatientRepository patientRepository,
    IPsychologistRepository psychologistRepository,
    IWorkScheduleRepository workScheduleRepository,
    ICurrentUserService currentUser,
    TimeProvider timeProvider)
    : IRequestHandler<RescheduleAppointmentCommand, AppointmentResponseDto>
{
    public async Task<AppointmentResponseDto> Handle(
        RescheduleAppointmentCommand request,
        CancellationToken cancellationToken)
    {
        var roleName = currentUser.RoleName;
        var isAdmin = string.Equals(roleName, RoleNames.Admin, StringComparison.OrdinalIgnoreCase);
        var isSuperAdmin = string.Equals(roleName, RoleNames.SuperAdmin, StringComparison.OrdinalIgnoreCase);
        var isPatient = string.Equals(roleName, RoleNames.Patient, StringComparison.OrdinalIgnoreCase);
        var isPsychologist = string.Equals(roleName, RoleNames.Psychologist, StringComparison.OrdinalIgnoreCase);
        if (!currentUser.IsAuthenticated ||
            currentUser.UserId == Guid.Empty ||
            (!isAdmin && !isSuperAdmin && !isPatient && !isPsychologist))
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La operación requiere un administrador, paciente o psicólogo autenticado.");
        }

        Guid? tenantScope;
        if (isAdmin || isSuperAdmin)
        {
            tenantScope = AdminTenantScope.Resolve(currentUser);
        }
        else if (currentUser.TenantId is Guid userTenantId && userTenantId != Guid.Empty)
        {
            tenantScope = userTenantId;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La operación requiere acceso a una empresa.");
        }

        var appointment = await appointmentRepository.GetByIdForTenantAsync(
                request.AppointmentId,
                tenantScope,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró la cita {request.AppointmentId}.");
        var tenantId = appointment.TenantId;

        if (isPatient)
        {
            var patient = await patientRepository.GetByUserIdAsync(
                    currentUser.UserId,
                    tenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException("No se encontró el perfil de paciente autenticado.");
            if (appointment.PatientId != patient.PatientId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException("Un paciente solo puede reprogramar sus propias citas.");
            }

            if (!appointment.CanBeRescheduledByPatient)
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El paciente solo puede reprogramar cada cita una vez.");
            }
        }
        else if (isPsychologist)
        {
            var ownPsychologist = await psychologistRepository.GetByUserIdForTenantAsync(
                    currentUser.UserId,
                    tenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    "No se encontró el perfil de psicólogo autenticado.");
            if (appointment.PsychologistId != ownPsychologist.PsychologistId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "El psicólogo solo puede reprogramar citas de su propia agenda.");
            }
        }

        if (request.PsychologistId.HasValue &&
            request.PsychologistId.Value != appointment.PsychologistId)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                "El reagendamiento conserva el psicólogo asignado a la cita.");
        }

        var psychologist = await psychologistRepository.GetByIdForTenantAsync(
                appointment.PsychologistId,
                tenantId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el psicólogo {appointment.PsychologistId}.");
        var dateAt = request.DateAt ?? appointment.DateAt;
        var startsAt = request.StartsAt ?? appointment.StartsAt;
        var endsAt = request.EndsAt ?? appointment.EndsAt;

        if (endsAt <= startsAt)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("La hora final debe ser posterior a la hora inicial.");
        }

        if (!AppointmentTimeRules.StartsInFuture(dateAt, startsAt, timeProvider.GetUtcNow()))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                "La fecha y hora de inicio de la cita deben ser futuras.");
        }

        var schedules = await workScheduleRepository.GetByPsychologistAsync(
            appointment.PsychologistId,
            tenantId,
            cancellationToken);
        if (!schedules.Any(schedule => schedule.Covers(dateAt.ToWeekDay(), startsAt, endsAt)))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("La cita debe estar dentro del horario laboral del psicólogo.");
        }

        if (await appointmentRepository.HasOverlapAsync(
                appointment.PsychologistId,
                dateAt,
                startsAt,
                endsAt,
                appointment.AppointmentId,
                cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El horario seleccionado se traslapa con otra cita.");
        }

        appointment.Reschedule(
            dateAt,
            startsAt,
            endsAt,
            countAsPatientReschedule: isPatient);

        if (!await appointmentRepository.UpdateIfNoOverlapAsync(appointment, cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El horario seleccionado se traslapa con otra cita.");
        }

        return CreateAppointmentHandler.ToResponse(appointment);
    }
}
