namespace PsyLink.Application.Features.Patients.DTOs;

/// <summary>Request body for assigning an existing patient to a tenant.</summary>
public sealed record AssignPatientTenantRequestDto
{
    public required Guid TenantId { get; init; }
}
