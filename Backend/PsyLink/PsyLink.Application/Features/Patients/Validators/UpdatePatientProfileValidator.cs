using FluentValidation;
using PsyLink.Application.Features.Diagnoses.Services.Commands;

namespace PsyLink.Application.Features.Diagnoses.Validators;

public sealed class UpdatePatientProfileValidator : AbstractValidator<UpdatePatientProfileCommand>
{
    public UpdatePatientProfileValidator()
    {
        RuleFor(command => command.PatientId).NotEmpty();
        RuleFor(command => command)
            .Must(command =>
                command.FirstNameSpecified ||
                command.LastNameSpecified ||
                command.EmailSpecified ||
                command.PhoneNumberSpecified ||
                command.BirthDateSpecified ||
                command.DescriptionSpecified)
            .WithMessage("Debe especificar al menos un campo para actualizar.");
        RuleFor(command => command.FirstName)
            .NotEmpty()
            .MaximumLength(100)
            .When(command => command.FirstNameSpecified && command.FirstName is not null);
        RuleFor(command => command.LastName)
            .NotEmpty()
            .MaximumLength(100)
            .When(command => command.LastNameSpecified && command.LastName is not null);
        RuleFor(command => command.Email)
            .NotEmpty()
            .EmailAddress()
            .When(command => command.EmailSpecified && command.Email is not null)
            .WithMessage("El correo electrónico no tiene un formato válido.");
        RuleFor(command => command.PhoneNumber)
            .Must(phone => phone is null || System.Text.RegularExpressions.Regex.IsMatch(
                phone,
                @"^\d{8}$"))
            .When(command => command.PhoneNumberSpecified && command.PhoneNumber is not null)
            .WithMessage("El teléfono debe contener exactamente 8 dígitos.");
        RuleFor(command => command.BirthDate)
            .Must(birthDate =>
                !birthDate.HasValue ||
                birthDate.Value <= DateOnly.FromDateTime(DateTime.UtcNow))
            .When(command => command.BirthDateSpecified)
            .WithMessage("La fecha de nacimiento no puede ser futura.");
    }
}
