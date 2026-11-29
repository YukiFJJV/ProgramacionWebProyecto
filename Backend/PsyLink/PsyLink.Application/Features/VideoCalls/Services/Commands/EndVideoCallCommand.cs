using MediatR;

namespace PsyLink.Application.Features.VideoCalls.Services.Commands;

public sealed record EndVideoCallCommand(Guid AppointmentId)
    : ICommand<Unit>;
