using FluentValidation;
using PsyLink.Application.Features.Tenants.Services.Commands;

namespace PsyLink.Application.Features.Tenants.Validators;

public sealed class GenerateTenantRegistrationLinkValidator
    : AbstractValidator<GenerateTenantRegistrationLinkCommand>
{
    public GenerateTenantRegistrationLinkValidator()
    {
        RuleFor(command => command.TenantId)
            .NotEmpty();

        RuleFor(command => command.ValidFrom)
            .NotEmpty();

        RuleFor(command => command.ValidTo)
            .NotEmpty()
            .GreaterThan(command => command.ValidFrom)
            .WithMessage("La fecha final debe ser posterior a la fecha inicial.");
    }
}
