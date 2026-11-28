using FluentValidation;
using PsyLink.Application.Features.Users.Services.Commands;

namespace PsyLink.Application.Features.Users.Validators;

public sealed class AssignUserToTenantValidator : AbstractValidator<AssignUserToTenantCommand>
{
    public AssignUserToTenantValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.TenantId).NotEmpty();
    }
}
