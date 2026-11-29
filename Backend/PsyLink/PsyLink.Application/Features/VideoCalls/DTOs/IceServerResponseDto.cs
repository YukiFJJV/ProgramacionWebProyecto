namespace PsyLink.Application.Features.VideoCalls.DTOs;

public sealed class IceServerResponseDto
{
    public IReadOnlyList<string> Urls { get; set; } = [];
    public string? Username { get; set; }
    public string? Credential { get; set; }
}
