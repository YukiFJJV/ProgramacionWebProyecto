using FluentValidation;
using PsyLink.Application.Features.Laboratories.Services.Commands;

namespace PsyLink.Application.Features.Laboratories.Validators;

public sealed class UpdateLaboratoryCommandValidator : AbstractValidator<UpdateLaboratoryCommand>
{
    public UpdateLaboratoryCommandValidator()
    {
        RuleFor(command => command.LaboratoryId).NotEmpty();
        RuleFor(command => command.Laboratory.Name)
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .Must(name => !string.IsNullOrWhiteSpace(name));

        RuleFor(command => command.Laboratory.PhoneId)
            .Must(phoneId => !phoneId.HasValue || phoneId.Value != Guid.Empty)
            .WithMessage("El teléfono debe ser un identificador válido.");
    }
}
