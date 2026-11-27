namespace PsyLink.Application.Features.Laboratories.DTOs;

/// <summary>Payload for replacing a laboratory's editable fields.</summary>
public sealed record UpdateLaboratoryRequestDto
{
    public required string Name { get; init; }
    public Guid? PhoneId { get; init; }
}
