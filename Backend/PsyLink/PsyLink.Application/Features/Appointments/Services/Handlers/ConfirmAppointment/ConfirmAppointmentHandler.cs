using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services;
using PsyLink.Application.Features.Appointments.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Appointments.Services.Handlers.ConfirmAppointment;

public sealed class ConfirmAppointmentHandler(
    IAppointmentRepository appointmentRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<ConfirmAppointmentCommand, AppointmentResponseDto>
{
    public async Task<AppointmentResponseDto> Handle(
        ConfirmAppointmentCommand request,
        CancellationToken cancellationToken)
    {
        var isPatient = string.Equals(
            currentUser.RoleName,
            RoleNames.Patient,
            StringComparison.OrdinalIgnoreCase);
        var isPsychologist = string.Equals(
            currentUser.RoleName,
            RoleNames.Psychologist,
            StringComparison.OrdinalIgnoreCase);

        if (!currentUser.IsAuthenticated ||
            currentUser.UserId == Guid.Empty ||
            (!isPatient && !isPsychologist) ||
            currentUser.TenantId is not Guid tenantId ||
            tenantId == Guid.Empty)
        {
            throw new ForbiddenException(
                "Solo el paciente o el psicólogo asignado pueden confirmar una cita.");
        }

        var appointment = await appointmentRepository.GetByIdForTenantAsync(
                request.AppointmentId,
                tenantId,
                cancellationToken)
            ?? throw new NotFoundException($"No se encontró la cita {request.AppointmentId}.");

        var isAssignedPatient = isPatient &&
                                appointment.Patient?.UserId == currentUser.UserId;
        var isAssignedPsychologist = isPsychologist &&
                                     appointment.Psychologist?.UserId == currentUser.UserId;
        if (!isAssignedPatient && !isAssignedPsychologist)
        {
            throw new ForbiddenException(
                "Solo el paciente o el psicólogo asignado pueden confirmar esta cita.");
        }

        if (appointment.Status != AppointmentStatus.Confirmed)
        {
            appointment.Confirm();
        }

        return AppointmentDtoMapper.ToResponse(appointment);
    }
}
