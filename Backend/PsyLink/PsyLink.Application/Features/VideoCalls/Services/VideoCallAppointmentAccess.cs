using PsyLink.Application.Features.VideoCalls.DTOs;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.VideoCalls.Services;

public sealed class VideoCallAppointmentAccess(
    IAppointmentRepository appointmentRepository,
    ICurrentUserService currentUser,
    IVideoCallSchedulePolicy schedulePolicy,
    TimeProvider timeProvider)
{
    public async Task<AuthorizedVideoCallAppointment> GetAsync(
        Guid appointmentId,
        bool requireJoinWindow,
        CancellationToken cancellationToken)
    {
        if (!currentUser.IsAuthenticated ||
            currentUser.UserId == Guid.Empty ||
            currentUser.RoleName is not (RoleNames.Patient or RoleNames.Psychologist) ||
            currentUser.TenantId is not Guid tenantId ||
            tenantId == Guid.Empty)
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La videollamada requiere un paciente o psicólogo autenticado.");
        }

        var appointment = await appointmentRepository.GetByIdForTenantAsync(
                appointmentId,
                tenantId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                $"No se encontró la cita {appointmentId}.");

        var clientUser = appointment.Patient?.User;
        var psychologistUser = appointment.Psychologist?.User;
        if (psychologistUser is null)
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "Solo los participantes asignados pueden acceder a esta videollamada.");
        }

        var psychologistUserId = psychologistUser.UserId;
        var currentUserRole = clientUser is not null &&
                              currentUser.UserId == clientUser.UserId
            ? VideoCallParticipantRole.Client
            : currentUser.UserId == psychologistUserId
                ? VideoCallParticipantRole.Psychologist
                : throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "Solo el paciente y el psicólogo asignados pueden acceder a esta videollamada.");

        if (clientUser is null)
        {
            throw new PsyLink.Application.Common.Exceptions.ConflictException(
                "La cita debe tener un paciente asignado para habilitar la videollamada.");
        }

        var clientUserId = clientUser.UserId;
        var schedule = schedulePolicy.GetSchedule(appointment);
        if (requireJoinWindow)
        {
            if (appointment.Status != AppointmentStatus.Confirmed)
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "La videollamada solo está disponible para citas confirmadas.");
            }

            if (!schedulePolicy.IsWithinJoinWindow(
                    appointment,
                    timeProvider.GetUtcNow()))
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "La cita todavía no está dentro de la ventana permitida para videollamada.");
            }
        }

        return new AuthorizedVideoCallAppointment(
            appointment,
            clientUserId,
            psychologistUserId,
            currentUserRole,
            schedule,
            ToParticipant(
                clientUserId,
                clientUser.FirstName,
                clientUser.LastName),
            ToParticipant(
                psychologistUserId,
                psychologistUser.FirstName,
                psychologistUser.LastName,
                appointment.Psychologist?.Specialty?.SpecialtyName));
    }

    private static VideoCallParticipantDto ToParticipant(
        Guid userId,
        string firstName,
        string lastName,
        string? specialty = null) =>
        new()
        {
            UserId = userId,
            FullName = $"{firstName} {lastName}".Trim(),
            Specialty = specialty
        };
}

public sealed record AuthorizedVideoCallAppointment(
    Appointment Appointment,
    Guid ClientUserId,
    Guid PsychologistUserId,
    VideoCallParticipantRole CurrentUserRole,
    VideoCallSchedule Schedule,
    VideoCallParticipantDto ClientInfo,
    VideoCallParticipantDto PsychologistInfo);
