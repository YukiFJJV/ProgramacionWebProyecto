using FluentValidation;
using PsyLink.Application.Features.Tickets.Services.Commands;
using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Features.Tickets.Validators;

public sealed class ReviewTicketValidator : AbstractValidator<ReviewTicketCommand>
{
    public ReviewTicketValidator()
    {
        RuleFor(command => command.TicketId).NotEmpty();
        RuleFor(command => command.Status)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(status => status.HasValue && Enum.IsDefined(status.Value))
            .WithMessage("El estado del ticket no es válido.");
        RuleFor(command => command.Details)
            .NotEmpty()
            .MaximumLength(2000);
    }
}
