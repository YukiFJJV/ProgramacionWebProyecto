namespace PsyLink.Application.Features.VideoCalls.DTOs;

public sealed class VideoCallContextResponseDto
{
    public Guid AppointmentId { get; set; }
    public DateTimeOffset ScheduledStartUtc { get; set; }
    public DateTimeOffset ScheduledEndUtc { get; set; }
    public string CurrentUserRole { get; set; } = string.Empty;
    public VideoCallParticipantDto ClientInfo { get; set; } = new();
    public VideoCallParticipantDto PsychologistInfo { get; set; } = new();
    public IReadOnlyList<IceServerResponseDto> IceServers { get; set; } = [];
}
