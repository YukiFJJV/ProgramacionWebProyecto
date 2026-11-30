using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Infrastructure.Services;
using Xunit;

namespace PsyLink.Tests;

public sealed class VideoCallInfrastructureTests
{
    [Fact]
    public void SchedulePolicy_ConvertsTegucigalpaAppointmentAndEnforcesJoinWindow()
    {
        var appointment = Appointment.Schedule(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2026, 11, 30),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0));
        var policy = new AppointmentVideoCallSchedulePolicy(
            Options.Create(new WebRtcOptions
            {
                TimeZoneId = "America/Tegucigalpa",
                EarlyJoinMinutes = 15
            }));

        var schedule = policy.GetSchedule(appointment);

        Assert.Equal(
            new DateTimeOffset(2026, 11, 30, 16, 0, 0, TimeSpan.Zero),
            schedule.ScheduledStartUtc);
        Assert.Equal(
            new DateTimeOffset(2026, 11, 30, 17, 0, 0, TimeSpan.Zero),
            schedule.ScheduledEndUtc);
        Assert.True(policy.IsWithinJoinWindow(
            appointment,
            schedule.ScheduledStartUtc.AddMinutes(-15)));
        Assert.False(policy.IsWithinJoinWindow(
            appointment,
            schedule.ScheduledStartUtc.AddMinutes(-15).AddTicks(-1)));
        Assert.True(policy.IsWithinJoinWindow(
            appointment,
            schedule.ScheduledEndUtc.AddTicks(-1)));
        Assert.False(policy.IsWithinJoinWindow(
            appointment,
            schedule.ScheduledEndUtc));
        Assert.False(policy.IsWithinJoinWindow(
            appointment,
            schedule.ScheduledEndUtc.AddTicks(1)));
    }

    [Fact]
    public void IceServerProvider_ReturnsStunAndCoturnCompatibleTemporaryCredentials()
    {
        var now = new DateTimeOffset(2026, 11, 30, 16, 0, 0, TimeSpan.Zero);
        var userId = Guid.NewGuid();
        const string turnSecret = "turn-test-secret";
        const int ttlSeconds = 7200;
        var provider = new CoturnIceServerProvider(
            Options.Create(new WebRtcOptions
            {
                StunUrls = ["stun:stun.example.test:3478"],
                TurnUrls =
                [
                    "turn:turn.example.test:3478?transport=udp",
                    "turn:turn.example.test:3478?transport=tcp",
                    "turns:turn.example.test:5349?transport=tcp"
                ],
                TurnStaticSecret = turnSecret,
                CredentialTtlSeconds = ttlSeconds
            }),
            new FixedTimeProvider(now));

        var servers = provider.GetIceServers(userId);

        Assert.Equal(2, servers.Count);
        Assert.Equal("stun:stun.example.test:3478", servers[0].Urls.Single());
        var turnServer = servers[1];
        var expectedUsername = $"{now.AddSeconds(ttlSeconds).ToUnixTimeSeconds()}:{userId}";
        var expectedCredential = Convert.ToBase64String(
            HMACSHA1.HashData(
                Encoding.UTF8.GetBytes(turnSecret),
                Encoding.UTF8.GetBytes(expectedUsername)));
        Assert.Equal(expectedUsername, turnServer.Username);
        Assert.Equal(expectedCredential, turnServer.Credential);
        Assert.Equal(
            [
                "turn:turn.example.test:3478?transport=udp",
                "turn:turn.example.test:3478?transport=tcp",
                "turns:turn.example.test:5349?transport=tcp"
            ],
            turnServer.Urls);
    }

    [Fact]
    public void WaitingRoomTracker_OnlyRelaysBetweenCurrentParticipantConnections()
    {
        var tracker = new InMemoryWaitingRoomTracker();
        var appointmentId = Guid.NewGuid();
        var clientId = Guid.NewGuid();
        var psychologistId = Guid.NewGuid();
        var clientConnection = "client-connection";
        var psychologistConnection = "psychologist-connection";

        var clientSnapshot = tracker.Register(
            appointmentId,
            clientId,
            VideoCallParticipantRole.Client,
            clientConnection);
        var bothSnapshot = tracker.Register(
            appointmentId,
            psychologistId,
            VideoCallParticipantRole.Psychologist,
            psychologistConnection);

        Assert.False(clientSnapshot.BothParticipantsPresent);
        Assert.True(bothSnapshot.BothParticipantsPresent);
        Assert.Equal(
            psychologistConnection,
            tracker.GetPeer(
                appointmentId,
                clientId,
                VideoCallParticipantRole.Client,
                clientConnection)?.ConnectionId);
        Assert.Null(tracker.GetPeer(
            appointmentId,
            clientId,
            VideoCallParticipantRole.Client,
            "stale-connection"));

        var departure = tracker.Remove(appointmentId, clientConnection);

        Assert.Equal(VideoCallParticipantRole.Client, departure?.Role);
        Assert.Equal(psychologistId, departure?.Peer?.UserId);
        Assert.Null(tracker.GetPeer(
            appointmentId,
            psychologistId,
            VideoCallParticipantRole.Psychologist,
            psychologistConnection));
    }

    [Fact]
    public async Task WaitingRoomTracker_SerializesJoinsForTheSameAppointment()
    {
        var tracker = new InMemoryWaitingRoomTracker();
        var appointmentId = Guid.NewGuid();
        var firstLock = await tracker.AcquireJoinLockAsync(
            appointmentId,
            CancellationToken.None);

        var secondLockTask = tracker.AcquireJoinLockAsync(
            appointmentId,
            CancellationToken.None).AsTask();

        Assert.False(secondLockTask.IsCompleted);
        await firstLock.DisposeAsync();
        await using var secondLock = await secondLockTask;
    }

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
    }
}
