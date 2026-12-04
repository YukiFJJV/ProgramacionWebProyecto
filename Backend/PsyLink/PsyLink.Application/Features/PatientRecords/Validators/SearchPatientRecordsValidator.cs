using FluentValidation;
using PsyLink.Application.Features.PatientRecords.Services.Queries;

namespace PsyLink.Application.Features.PatientRecords.Validators;

public sealed class SearchPatientRecordsValidator
    : AbstractValidator<SearchPatientRecordsQuery>
{
    public SearchPatientRecordsValidator()
    {
        RuleFor(query => query.Search)
            .NotEmpty()
            .Must(search => !string.IsNullOrWhiteSpace(search))
            .MaximumLength(200);
        RuleFor(query => query.Page).GreaterThan(0);
        RuleFor(query => query.PageSize).InclusiveBetween(1, 100);
    }
}
