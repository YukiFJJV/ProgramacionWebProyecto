using FluentValidation;
using PsyLink.Application.Features.Appointments.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Appointments.Validators;

public sealed class CreateAppointmentValidator : AbstractValidator<CreateAppointmentCommand>
{
    public CreateAppointmentValidator(ICurrentUserService currentUser)
    {
        RuleFor(command => command.Appointment).NotNull();
        When(command => command.Appointment is not null, () =>
        {
            RuleFor(command => command.Appointment.PsychologistId)
                .Must(id => !id.HasValue || id.Value != Guid.Empty)
                .WithMessage("El identificador del psicólogo no es válido.");
            RuleFor(command => command.Appointment.PatientId)
                .Must(id => !id.HasValue || id.Value != Guid.Empty)
                .WithMessage("El identificador del paciente no es válido.");

            When(
                _ => string.Equals(
                    currentUser.RoleName,
                    RoleNames.Patient,
                    StringComparison.OrdinalIgnoreCase),
                () => RuleFor(command => command.Appointment.PsychologistId)
                    .Must(id => id.HasValue && id.Value != Guid.Empty)
                    .WithMessage("El paciente debe especificar el psicólogo de la cita."));

            RuleFor(command => command.Appointment.DateAt)
                .Must(dateAt => dateAt >= DateOnly.FromDateTime(DateTime.UtcNow))
                .WithMessage("La fecha de la cita no puede ser anterior a hoy.");
            RuleFor(command => command.Appointment.EndsAt)
                .Must((command, endsAt) => endsAt > command.Appointment.StartsAt)
                .WithMessage("La hora final debe ser posterior a la hora inicial.");
        });
    }
}
