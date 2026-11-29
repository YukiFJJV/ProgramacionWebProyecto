using MediatR;
using PsyLink.Application.Features.VideoCalls.Services.Commands;
using PsyLink.Application.Interfaces;

namespace PsyLink.Application.Features.VideoCalls.Services.Handlers.MarkCallStarted;

public sealed class MarkCallStartedHandler(
    VideoCallAppointmentAccess appointmentAccess,
    IVideoCallSessionRepository sessionRepository,
    TimeProvider timeProvider)
    : IRequestHandler<MarkCallStartedCommand, Unit>
{
    public async Task<Unit> Handle(
        MarkCallStartedCommand request,
        CancellationToken cancellationToken)
    {
        var context = await appointmentAccess.GetAsync(
            request.AppointmentId,
            requireJoinWindow: true,
            cancellationToken);
        var session = await sessionRepository.GetByAppointmentIdAsync(
                context.Appointment.AppointmentId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                "La sesión de videollamada todavía no existe.");

        EnsureParticipantsMatch(context, session);
        session.StartCall(timeProvider.GetUtcNow().UtcDateTime);
        await sessionRepository.UpdateAsync(session, cancellationToken);
        return Unit.Value;
    }

    private static void EnsureParticipantsMatch(
        AuthorizedVideoCallAppointment context,
        PsyLink.Domain.Clinical.VideoCallSession session)
    {
        if (session.ClientUserId != context.ClientUserId ||
            session.PsychologistUserId != context.PsychologistUserId)
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La sesión de videollamada no corresponde a los participantes actuales de la cita.");
        }
    }
}
