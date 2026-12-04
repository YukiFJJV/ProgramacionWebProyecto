namespace PsyLink.Application.Features.Diagnoses.DTOs;

public class DiagnosisResponseDto
{
    public Guid DiagnosisId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}
