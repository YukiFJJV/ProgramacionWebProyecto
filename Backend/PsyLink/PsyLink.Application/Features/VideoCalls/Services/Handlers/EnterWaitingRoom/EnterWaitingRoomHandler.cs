using MediatR;
using PsyLink.Application.Features.VideoCalls.DTOs;
using PsyLink.Application.Features.VideoCalls.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;

namespace PsyLink.Application.Features.VideoCalls.Services.Handlers.EnterWaitingRoom;

public sealed class EnterWaitingRoomHandler(
    VideoCallAppointmentAccess appointmentAccess,
    IVideoCallSessionRepository sessionRepository,
    ICurrentUserService currentUser,
    TimeProvider timeProvider)
    : IRequestHandler<EnterWaitingRoomCommand, WaitingRoomEntryResponseDto>
{
    public async Task<WaitingRoomEntryResponseDto> Handle(
        EnterWaitingRoomCommand request,
        CancellationToken cancellationToken)
    {
        var context = await appointmentAccess.GetAsync(
            request.AppointmentId,
            requireJoinWindow: true,
            cancellationToken);
        var session = await sessionRepository.GetByAppointmentIdAsync(
            context.Appointment.AppointmentId,
            cancellationToken);
        var isNew = session is null;
        session ??= VideoCallSession.Create(
            context.Appointment.AppointmentId,
            context.ClientUserId,
            context.PsychologistUserId);

        if (session.ClientUserId != context.ClientUserId ||
            session.PsychologistUserId != context.PsychologistUserId)
        {
            session.ReassignParticipants(
                context.ClientUserId,
                context.PsychologistUserId);
        }

        session.RegisterWaitingArrival(
            currentUser.UserId,
            timeProvider.GetUtcNow().UtcDateTime);

        if (isNew)
        {
            await sessionRepository.AddAsync(session, cancellationToken);
        }
        else
        {
            await sessionRepository.UpdateAsync(session, cancellationToken);
        }

        return new WaitingRoomEntryResponseDto
        {
            AppointmentId = session.AppointmentId,
            ClientUserId = session.ClientUserId,
            PsychologistUserId = session.PsychologistUserId,
            CurrentUserRole = context.CurrentUserRole,
            Status = session.Status,
            ClientInfo = context.ClientInfo,
            PsychologistInfo = context.PsychologistInfo
        };
    }
}
