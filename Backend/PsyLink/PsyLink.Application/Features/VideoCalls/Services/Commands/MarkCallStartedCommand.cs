using MediatR;

namespace PsyLink.Application.Features.VideoCalls.Services.Commands;

public sealed record MarkCallStartedCommand(Guid AppointmentId)
    : ICommand<Unit>;
