using System.Collections.Concurrent;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;

namespace PsyLink.Infrastructure.Services;

public sealed class InMemoryWaitingRoomTracker : IWaitingRoomTracker
{
    private readonly ConcurrentDictionary<Guid, RoomState> _rooms = new();

    public async ValueTask<IAsyncDisposable> AcquireJoinLockAsync(
        Guid appointmentId,
        CancellationToken cancellationToken)
    {
        if (appointmentId == Guid.Empty)
        {
            throw new ArgumentException(
                "La cita es obligatoria.",
                nameof(appointmentId));
        }

        while (true)
        {
            var room = _rooms.GetOrAdd(appointmentId, static _ => new RoomState());
            await room.JoinGate.WaitAsync(cancellationToken);

            lock (room.Gate)
            {
                if (!room.Retired)
                {
                    return new RoomLockLease(
                        this,
                        appointmentId,
                        room);
                }
            }

            room.JoinGate.Release();
        }
    }

    public WaitingRoomSnapshot Register(
        Guid appointmentId,
        Guid userId,
        VideoCallParticipantRole role,
        string connectionId)
    {
        if (appointmentId == Guid.Empty || userId == Guid.Empty ||
            string.IsNullOrWhiteSpace(connectionId))
        {
            throw new ArgumentException(
                "La cita, el usuario y la conexión son obligatorios.");
        }

        if (!Enum.IsDefined(role))
        {
            throw new ArgumentOutOfRangeException(nameof(role));
        }

        while (true)
        {
            var room = _rooms.GetOrAdd(appointmentId, static _ => new RoomState());
            lock (room.Gate)
            {
                if (room.Retired)
                {
                    continue;
                }

                var participant = new WaitingRoomPeer(userId, connectionId, role);
                if (role == VideoCallParticipantRole.Client)
                {
                    room.Client = participant;
                }
                else
                {
                    room.Psychologist = participant;
                }

                return Snapshot(appointmentId, room);
            }
        }
    }

    public WaitingRoomPeer? GetPeer(
        Guid appointmentId,
        Guid userId,
        VideoCallParticipantRole role,
        string connectionId)
    {
        if (!_rooms.TryGetValue(appointmentId, out var room))
        {
            return null;
        }

        lock (room.Gate)
        {
            if (room.Retired)
            {
                return null;
            }

            var sender = role == VideoCallParticipantRole.Client
                ? room.Client
                : room.Psychologist;
            if (sender is null ||
                sender.UserId != userId ||
                sender.ConnectionId != connectionId)
            {
                return null;
            }

            return role == VideoCallParticipantRole.Client
                ? room.Psychologist
                : room.Client;
        }
    }

    public void MarkCallStarted(Guid appointmentId)
    {
        if (!_rooms.TryGetValue(appointmentId, out var room))
        {
            throw new InvalidOperationException(
                "La sala de espera no está activa.");
        }

        lock (room.Gate)
        {
            if (room.Retired)
            {
                throw new InvalidOperationException(
                    "La sala de espera no está activa.");
            }

            if (room.Client is null || room.Psychologist is null)
            {
                throw new InvalidOperationException(
                    "Ambos participantes deben estar conectados para iniciar la llamada.");
            }

            room.IsCallStarted = true;
        }
    }

    public WaitingRoomRemoval? Remove(
        Guid appointmentId,
        string connectionId)
    {
        if (!_rooms.TryGetValue(appointmentId, out var room))
        {
            return null;
        }

        lock (room.Gate)
        {
            if (room.Retired)
            {
                return null;
            }

            return RemoveFromRoom(appointmentId, connectionId, room);
        }
    }

    public IReadOnlyList<WaitingRoomRemoval> RemoveFromAllRooms(
        string connectionId)
    {
        var departures = new List<WaitingRoomRemoval>();
        foreach (var (appointmentId, room) in _rooms)
        {
            lock (room.Gate)
            {
                if (room.Retired)
                {
                    continue;
                }

                var departure = RemoveFromRoom(
                    appointmentId,
                    connectionId,
                    room);
                if (departure is not null)
                {
                    departures.Add(departure);
                }
            }
        }

        return departures;
    }

    private WaitingRoomRemoval? RemoveFromRoom(
        Guid appointmentId,
        string connectionId,
        RoomState room)
    {
        if (room.Client?.ConnectionId == connectionId)
        {
            var departing = room.Client;
            var wasCallStarted = room.IsCallStarted;
            room.Client = null;
            var peer = room.Psychologist;
            RetireIfEmpty(appointmentId, room);
            return new WaitingRoomRemoval(
                appointmentId,
                VideoCallParticipantRole.Client,
                departing.UserId,
                peer,
                wasCallStarted && peer is null);
        }

        if (room.Psychologist?.ConnectionId == connectionId)
        {
            var departing = room.Psychologist;
            var wasCallStarted = room.IsCallStarted;
            room.Psychologist = null;
            var peer = room.Client;
            RetireIfEmpty(appointmentId, room);
            return new WaitingRoomRemoval(
                appointmentId,
                VideoCallParticipantRole.Psychologist,
                departing.UserId,
                peer,
                wasCallStarted && peer is null);
        }

        return null;
    }

    private void RetireIfEmpty(Guid appointmentId, RoomState room)
    {
        if (room.Client is not null || room.Psychologist is not null)
        {
            return;
        }

        if (room.JoinGate.CurrentCount == 0)
        {
            return;
        }

        room.IsCallStarted = false;
        room.Retired = true;
        _rooms.TryRemove(appointmentId, out _);
    }

    private void OnJoinLockReleased(Guid appointmentId, RoomState room)
    {
        lock (room.Gate)
        {
            RetireIfEmpty(appointmentId, room);
        }
    }

    private static WaitingRoomSnapshot Snapshot(
        Guid appointmentId,
        RoomState room) =>
        new(appointmentId, room.Client, room.Psychologist, room.IsCallStarted);

    private sealed class RoomState
    {
        public object Gate { get; } = new();
        public SemaphoreSlim JoinGate { get; } = new(1, 1);
        public WaitingRoomPeer? Client { get; set; }
        public WaitingRoomPeer? Psychologist { get; set; }
        public bool IsCallStarted { get; set; }
        public bool Retired { get; set; }
    }

    private sealed class RoomLockLease(
        InMemoryWaitingRoomTracker owner,
        Guid appointmentId,
        RoomState room) : IAsyncDisposable
    {
        public ValueTask DisposeAsync()
        {
            room.JoinGate.Release();
            owner.OnJoinLockReleased(appointmentId, room);
            return ValueTask.CompletedTask;
        }
    }
}
