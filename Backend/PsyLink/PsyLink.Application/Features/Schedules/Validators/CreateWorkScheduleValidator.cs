using FluentValidation;
using PsyLink.Application.Features.Schedules.Services.Commands;

namespace PsyLink.Application.Features.Schedules.Validators;

public sealed class CreateWorkScheduleValidator : AbstractValidator<CreateWorkScheduleCommand>
{
    public CreateWorkScheduleValidator()
    {
        RuleFor(command => command.PsychologistId).NotEmpty();
        RuleFor(command => command.Schedule)
            .NotNull()
            .WithMessage("El objeto de horario es obligatorio.");
        When(command => command.Schedule is not null, () =>
        {
            RuleFor(command => command.Schedule.WeekDay)
                .Must(day => Enum.IsDefined(day))
                .WithMessage("El día de la semana no es válido.");
            RuleFor(command => command.Schedule.EndsAt)
                .Must((command, endsAt) => endsAt > command.Schedule.StartsAt)
                .WithMessage("La hora final debe ser posterior a la hora inicial.");
        });
    }
}
