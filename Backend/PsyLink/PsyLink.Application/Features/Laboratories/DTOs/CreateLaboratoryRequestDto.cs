namespace PsyLink.Application.Features.Laboratories.DTOs;

/// <summary>Payload for creating a laboratory.</summary>
public sealed record CreateLaboratoryRequestDto
{
    public required string Name { get; init; }
    public Guid? PhoneId { get; init; }
}
