using PsyLink.Application.Common.Messaging;
using PsyLink.Application.Features.Patients.DTOs;

namespace PsyLink.Application.Features.Patients.Services.Commands;

public sealed record AssignPatientToTenantCommand(
    Guid PatientId,
    Guid TenantId) : ICommand<PatientResponseDto>;
