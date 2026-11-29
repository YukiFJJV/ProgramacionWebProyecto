using FluentValidation;
using PsyLink.Application.Features.VideoCalls.Services.Commands;
using PsyLink.Application.Features.VideoCalls.Services.Queries;

namespace PsyLink.Application.Features.VideoCalls.Validators;

public sealed class GetVideoCallContextValidator
    : AbstractValidator<GetVideoCallContextQuery>
{
    public GetVideoCallContextValidator() =>
        RuleFor(query => query.AppointmentId).NotEmpty();
}

public sealed class GetIceServersValidator : AbstractValidator<GetIceServersQuery>
{
    public GetIceServersValidator() =>
        RuleFor(query => query.AppointmentId).NotEmpty();
}

public sealed class EnterWaitingRoomValidator
    : AbstractValidator<EnterWaitingRoomCommand>
{
    public EnterWaitingRoomValidator() =>
        RuleFor(command => command.AppointmentId).NotEmpty();
}

public sealed class MarkCallStartedValidator
    : AbstractValidator<MarkCallStartedCommand>
{
    public MarkCallStartedValidator() =>
        RuleFor(command => command.AppointmentId).NotEmpty();
}

public sealed class EndVideoCallValidator : AbstractValidator<EndVideoCallCommand>
{
    public EndVideoCallValidator() =>
        RuleFor(command => command.AppointmentId).NotEmpty();
}
