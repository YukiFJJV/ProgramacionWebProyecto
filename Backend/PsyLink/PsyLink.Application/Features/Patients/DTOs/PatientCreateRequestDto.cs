namespace PsyLink.Application.Features.Patients.DTOs;

/// <summary>Datos necesarios para registrar el perfil del paciente autenticado.</summary>
public sealed record PatientCreateRequestDto
{
    public DateOnly BirthDate { get; init; }
    public string? Description { get; init; }
}
