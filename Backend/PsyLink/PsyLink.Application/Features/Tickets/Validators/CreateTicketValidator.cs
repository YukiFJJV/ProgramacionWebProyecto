using FluentValidation;
using PsyLink.Application.Features.Tickets.Services.Commands;

namespace PsyLink.Application.Features.Tickets.Validators;

public sealed class CreateTicketValidator : AbstractValidator<CreateTicketCommand>
{
    public CreateTicketValidator()
    {
        RuleFor(command => command.Request.TenantId).NotEmpty();
        RuleFor(command => command.Request.Details)
            .NotEmpty()
            .MaximumLength(2000);
    }
}
