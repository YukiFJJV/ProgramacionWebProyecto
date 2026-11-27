using FluentValidation;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Validators;

public sealed class UpdateUserValidator : AbstractValidator<UpdateUserCommand>
{
    public UpdateUserValidator(IUserRepository userRepository)
    {
        RuleFor(command => command)
            .Must(command =>
                command.EmailSpecified ||
                command.FirstNameSpecified ||
                command.LastNameSpecified ||
                command.PhoneNumberSpecified ||
                command.RoleIdSpecified ||
                command.BirthDateSpecified ||
                command.ActiveSpecified)
            .WithMessage("Debe especificar al menos un campo para actualizar.");

        RuleFor(command => command.Email)
            .NotEmpty()
            .EmailAddress()
            .When(command => command.EmailSpecified && command.Email is not null)
            .WithMessage("El correo electrónico no tiene un formato válido.");
        RuleFor(command => command)
            .MustAsync(async (command, cancellationToken) =>
                !command.EmailSpecified ||
                string.IsNullOrWhiteSpace(command.Email) ||
                !await userRepository.ExistsByEmailAsync(
                    command.Email,
                    command.UserId,
                    cancellationToken))
            .WithMessage("Ya existe una cuenta con ese correo electrónico.");

        RuleFor(command => command.FirstName)
            .NotEmpty()
            .When(command => command.FirstNameSpecified && command.FirstName is not null);
        RuleFor(command => command.LastName)
            .NotEmpty()
            .When(command => command.LastNameSpecified && command.LastName is not null);
        RuleFor(command => command.PhoneNumber)
            .Must(phone => phone is null || System.Text.RegularExpressions.Regex.IsMatch(
                phone,
                @"^\d{8}$"))
            .When(command => command.PhoneNumberSpecified && command.PhoneNumber is not null)
            .WithMessage("El teléfono debe contener exactamente 8 dígitos.");
        RuleFor(command => command.RoleId)
            .MustAsync(async (roleId, cancellationToken) =>
            {
                if (!roleId.HasValue)
                {
                    return true;
                }

                var role = await userRepository.GetRoleByIdAsync(roleId.Value, cancellationToken);
                return role is not null && role.Name != RoleNames.SuperAdmin;
            })
            .When(command => command.RoleIdSpecified && command.RoleId.HasValue)
            .WithMessage("Debe asignarse un rol válido distinto de SUPER_ADMIN.");

        RuleFor(command => command.BirthDate)
            .LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.UtcNow))
            .When(command => command.BirthDateSpecified && command.BirthDate.HasValue)
            .WithMessage("La fecha de nacimiento no puede ser futura.");
    }
}
