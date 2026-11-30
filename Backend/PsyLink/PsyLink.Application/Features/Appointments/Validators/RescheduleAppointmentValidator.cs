using FluentValidation;
using PsyLink.Application.Features.Appointments;
using PsyLink.Application.Features.Appointments.Services.Commands;

namespace PsyLink.Application.Features.Appointments.Validators;

public sealed class RescheduleAppointmentValidator : AbstractValidator<RescheduleAppointmentCommand>
{
    public RescheduleAppointmentValidator(TimeProvider timeProvider)
    {
        RuleFor(command => command.AppointmentId).NotEmpty();
        RuleFor(command => command)
            .Must(command =>
                command.PsychologistId.HasValue ||
                command.DateAt.HasValue ||
                command.StartsAt.HasValue ||
                command.EndsAt.HasValue)
            .WithMessage("Debe especificar al menos un campo para reprogramar la cita.");
        RuleFor(command => command.PsychologistId)
            .Must(psychologistId =>
                !psychologistId.HasValue || psychologistId.Value != Guid.Empty)
            .WithMessage("El identificador del psicólogo no es válido.");
        RuleFor(command => command)
            .Must(command =>
                !command.StartsAt.HasValue ||
                !command.EndsAt.HasValue ||
                command.EndsAt > command.StartsAt)
            .WithMessage("La hora final debe ser posterior a la hora inicial.");
        RuleFor(command => command.DateAt)
            .Must(dateAt =>
                !dateAt.HasValue ||
                dateAt.Value >= AppointmentTimeRules.GetBusinessDate(timeProvider.GetUtcNow()))
            .WithMessage("La fecha de la cita no puede ser anterior a hoy.");
        RuleFor(command => command)
            .Must(command =>
                !command.DateAt.HasValue ||
                !command.StartsAt.HasValue ||
                AppointmentTimeRules.StartsInFuture(
                    command.DateAt.Value,
                    command.StartsAt.Value,
                    timeProvider.GetUtcNow()))
            .WithMessage("La fecha y hora de inicio de la cita deben ser futuras.");
    }
}
