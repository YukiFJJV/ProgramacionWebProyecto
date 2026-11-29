using MediatR;
using PsyLink.Application.Features.VideoCalls.DTOs;
using PsyLink.Application.Features.VideoCalls.Services.Queries;
using PsyLink.Application.Interfaces;

namespace PsyLink.Application.Features.VideoCalls.Services.Handlers.GetIceServers;

public sealed class GetIceServersHandler(
    VideoCallAppointmentAccess appointmentAccess,
    IIceServerProvider iceServerProvider,
    ICurrentUserService currentUser)
    : IRequestHandler<GetIceServersQuery, IceServersResponseDto>
{
    public async Task<IceServersResponseDto> Handle(
        GetIceServersQuery request,
        CancellationToken cancellationToken)
    {
        _ = await appointmentAccess.GetAsync(
            request.AppointmentId,
            requireJoinWindow: false,
            cancellationToken);

        return new IceServersResponseDto
        {
            IceServers = iceServerProvider.GetIceServers(currentUser.UserId)
        };
    }
}
