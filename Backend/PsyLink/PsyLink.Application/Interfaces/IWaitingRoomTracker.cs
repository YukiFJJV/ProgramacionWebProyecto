using PsyLink.Domain.Clinical;

namespace PsyLink.Application.Interfaces;

public interface IWaitingRoomTracker
{
    ValueTask<IAsyncDisposable> AcquireJoinLockAsync(
        Guid appointmentId,
        CancellationToken cancellationToken);

    WaitingRoomSnapshot Register(
        Guid appointmentId,
        Guid userId,
        VideoCallParticipantRole role,
        string connectionId);

    void MarkCallStarted(Guid appointmentId);

    WaitingRoomPeer? GetPeer(
        Guid appointmentId,
        Guid userId,
        VideoCallParticipantRole role,
        string connectionId);

    WaitingRoomRemoval? Remove(
        Guid appointmentId,
        string connectionId);

    IReadOnlyList<WaitingRoomRemoval> RemoveFromAllRooms(string connectionId);
}

public sealed record WaitingRoomPeer(
    Guid UserId,
    string ConnectionId,
    VideoCallParticipantRole Role);

public sealed record WaitingRoomSnapshot(
    Guid AppointmentId,
    WaitingRoomPeer? Client,
    WaitingRoomPeer? Psychologist,
    bool IsCallStarted)
{
    public bool BothParticipantsPresent => Client is not null && Psychologist is not null;
}

public sealed record WaitingRoomRemoval(
    Guid AppointmentId,
    VideoCallParticipantRole Role,
    Guid UserId,
    WaitingRoomPeer? Peer,
    bool ShouldCompleteSession = false);
