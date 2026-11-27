using FluentValidation;
using PsyLink.Application.Features.Laboratories.Services.Commands;

namespace PsyLink.Application.Features.Laboratories.Validators;

public sealed class DeleteLaboratoryCommandValidator : AbstractValidator<DeleteLaboratoryCommand>
{
    public DeleteLaboratoryCommandValidator()
    {
        RuleFor(command => command.LaboratoryId).NotEmpty();
    }
}
