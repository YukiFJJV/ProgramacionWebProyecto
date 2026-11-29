namespace PsyLink.Application.Features.VideoCalls.DTOs;

public sealed class VideoCallParticipantDto
{
    public Guid UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Specialty { get; set; }
    public string? AvatarUrl { get; set; }
}
