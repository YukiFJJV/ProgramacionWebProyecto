using MediatR;
using PsyLink.Application.Features.VideoCalls.Services.Commands;
using PsyLink.Application.Interfaces;

namespace PsyLink.Application.Features.VideoCalls.Services.Handlers.EndVideoCall;

public sealed class EndVideoCallHandler(
    VideoCallAppointmentAccess appointmentAccess,
    IVideoCallSessionRepository sessionRepository,
    TimeProvider timeProvider)
    : IRequestHandler<EndVideoCallCommand, Unit>
{
    public async Task<Unit> Handle(
        EndVideoCallCommand request,
        CancellationToken cancellationToken)
    {
        var context = await appointmentAccess.GetAsync(
            request.AppointmentId,
            requireJoinWindow: false,
            cancellationToken);
        var session = await sessionRepository.GetByAppointmentIdAsync(
                context.Appointment.AppointmentId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                "La sesión de videollamada no existe.");

        if (session.ClientUserId != context.ClientUserId ||
            session.PsychologistUserId != context.PsychologistUserId)
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La sesión de videollamada no corresponde a los participantes actuales de la cita.");
        }

        var now = timeProvider.GetUtcNow();
        if (now < context.Schedule.ScheduledEndUtc)
        {
            return Unit.Value;
        }

        session.EndCall(now.UtcDateTime);
        await sessionRepository.UpdateAsync(session, cancellationToken);
        return Unit.Value;
    }
}
