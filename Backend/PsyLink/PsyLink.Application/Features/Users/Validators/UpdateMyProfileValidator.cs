using FluentValidation;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Validators;

public sealed class UpdateMyProfileValidator : AbstractValidator<UpdateMyProfileCommand>
{
    public UpdateMyProfileValidator(
        IUserRepository userRepository,
        ICurrentUserService currentUser)
    {
        RuleFor(command => command)
            .Must(command =>
                command.EmailSpecified ||
                command.FirstNameSpecified ||
                command.LastNameSpecified ||
                command.BirthDateSpecified)
            .WithMessage("Modifica al menos un campo antes de guardar.");

        RuleFor(command => command.Email)
            .NotEmpty()
            .EmailAddress()
            .MaximumLength(254)
            .When(command => command.EmailSpecified)
            .WithMessage("El correo electrónico no tiene un formato válido.");

        RuleFor(command => command.FirstName)
            .NotEmpty()
            .MaximumLength(100)
            .When(command => command.FirstNameSpecified)
            .WithMessage("El nombre es obligatorio y no puede superar los 100 caracteres.");

        RuleFor(command => command.LastName)
            .NotEmpty()
            .MaximumLength(100)
            .When(command => command.LastNameSpecified)
            .WithMessage("El apellido es obligatorio y no puede superar los 100 caracteres.");

        RuleFor(command => command.BirthDate)
            .NotNull()
            .Must(birthDate =>
                !birthDate.HasValue ||
                birthDate.Value <= DateOnly.FromDateTime(DateTime.UtcNow))
            .When(command => command.BirthDateSpecified)
            .WithMessage("La fecha de nacimiento no puede estar vacía ni ser futura.");

        RuleFor(command => command)
            .MustAsync(async (command, cancellationToken) =>
                !command.EmailSpecified ||
                string.IsNullOrWhiteSpace(command.Email) ||
                !await userRepository.ExistsByEmailForSelfServiceAsync(
                    command.Email.Trim(),
                    currentUser.UserId,
                    cancellationToken))
            .WithMessage("Ya existe una cuenta con ese correo electrónico.");

        RuleFor(command => command.BirthDateSpecified)
            .Equal(false)
            .When(_ => currentUser.RoleName != RoleNames.Patient)
            .WithMessage("La fecha de nacimiento solo puede modificarse desde un perfil de paciente.");
    }
}
