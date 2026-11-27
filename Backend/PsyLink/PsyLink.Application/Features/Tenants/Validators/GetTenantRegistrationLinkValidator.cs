using FluentValidation;
using PsyLink.Application.Features.Tenants.Services;
using PsyLink.Application.Features.Tenants.Services.Queries;

namespace PsyLink.Application.Features.Tenants.Validators;

public sealed class GetTenantRegistrationLinkValidator
    : AbstractValidator<GetTenantRegistrationLinkQuery>
{
    public GetTenantRegistrationLinkValidator()
    {
        RuleFor(query => query.LinkToken)
            .NotEmpty()
            .MaximumLength(75)
            .Matches(TenantRegistrationLinkToken.Pattern)
            .WithMessage("El token del enlace de registro no tiene un formato válido.");
    }
}
