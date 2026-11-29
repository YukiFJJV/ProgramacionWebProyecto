using MediatR;
using PsyLink.Application.Features.VideoCalls.DTOs;
using PsyLink.Application.Features.VideoCalls.Services.Queries;
using PsyLink.Application.Interfaces;

namespace PsyLink.Application.Features.VideoCalls.Services.Handlers.GetVideoCallContext;

public sealed class GetVideoCallContextHandler(
    VideoCallAppointmentAccess appointmentAccess,
    IIceServerProvider iceServerProvider,
    ICurrentUserService currentUser)
    : IRequestHandler<GetVideoCallContextQuery, VideoCallContextResponseDto>
{
    public async Task<VideoCallContextResponseDto> Handle(
        GetVideoCallContextQuery request,
        CancellationToken cancellationToken)
    {
        var context = await appointmentAccess.GetAsync(
            request.AppointmentId,
            requireJoinWindow: true,
            cancellationToken);

        return new VideoCallContextResponseDto
        {
            AppointmentId = context.Appointment.AppointmentId,
            ScheduledStartUtc = context.Schedule.ScheduledStartUtc,
            ScheduledEndUtc = context.Schedule.ScheduledEndUtc,
            CurrentUserRole = context.CurrentUserRole.ToString(),
            ClientInfo = context.ClientInfo,
            PsychologistInfo = context.PsychologistInfo,
            IceServers = iceServerProvider.GetIceServers(currentUser.UserId)
        };
    }
}
