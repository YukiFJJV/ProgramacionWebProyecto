using PsyLink.Domain.Clinical;

namespace PsyLink.Application.Features.VideoCalls.DTOs;

public sealed class WaitingRoomEntryResponseDto
{
    public Guid AppointmentId { get; set; }
    public Guid ClientUserId { get; set; }
    public Guid PsychologistUserId { get; set; }
    public VideoCallParticipantRole CurrentUserRole { get; set; }
    public VideoCallStatus Status { get; set; }
    public VideoCallParticipantDto ClientInfo { get; set; } = new();
    public VideoCallParticipantDto PsychologistInfo { get; set; } = new();
}
