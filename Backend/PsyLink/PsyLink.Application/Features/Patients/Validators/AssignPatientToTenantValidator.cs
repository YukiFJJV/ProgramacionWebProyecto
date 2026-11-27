using FluentValidation;
using PsyLink.Application.Features.Patients.Services.Commands;

namespace PsyLink.Application.Features.Patients.Validators;

public sealed class AssignPatientToTenantValidator : AbstractValidator<AssignPatientToTenantCommand>
{
    public AssignPatientToTenantValidator()
    {
        RuleFor(command => command.PatientId).NotEmpty();
        RuleFor(command => command.TenantId).NotEmpty();
    }
}
