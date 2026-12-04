using FluentValidation;
using PsyLink.Application.Features.PatientRecords.Services.Queries;

namespace PsyLink.Application.Features.PatientRecords.Validators;

public sealed class SearchRecordAppointmentCandidatesValidator
    : AbstractValidator<SearchRecordAppointmentCandidatesQuery>
{
    public SearchRecordAppointmentCandidatesValidator()
    {
        RuleFor(query => query.PatientName)
            .MaximumLength(200)
            .When(query => query.PatientName is not null);
        RuleFor(query => query.PatientEmail)
            .MaximumLength(200)
            .When(query => query.PatientEmail is not null);
        RuleFor(query => query.Page).GreaterThan(0);
        RuleFor(query => query.PageSize).InclusiveBetween(1, 100);
        RuleFor(query => query)
            .Must(query =>
                !string.IsNullOrWhiteSpace(query.PatientName) ||
                !string.IsNullOrWhiteSpace(query.PatientEmail) ||
                query.DateAt.HasValue)
            .WithMessage("Es necesario indicar nombre, correo o fecha para buscar citas.");
    }
}
