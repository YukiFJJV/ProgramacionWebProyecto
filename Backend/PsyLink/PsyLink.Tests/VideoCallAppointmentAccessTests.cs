using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.VideoCalls.Services;
using PsyLink.Application.Features.VideoCalls.Services.Commands;
using PsyLink.Application.Features.VideoCalls.Services.Handlers.EndVideoCall;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Services;
using Xunit;

namespace PsyLink.Tests;

public sealed class VideoCallAppointmentAccessTests
{
    [Fact]
    public async Task GetAsync_ReturnsParticipantContextForAssignedClient()
    {
        var fixture = new Fixture();

        var context = await fixture.CreateAccess(fixture.ClientUserId)
            .GetAsync(fixture.Appointment.AppointmentId, true, CancellationToken.None);

        Assert.Equal(VideoCallParticipantRole.Client, context.CurrentUserRole);
        Assert.Equal(fixture.ClientUserId, context.ClientInfo.UserId);
        Assert.Equal("Client Name", context.ClientInfo.FullName);
        Assert.Equal(fixture.PsychologistUserId, context.PsychologistInfo.UserId);
        Assert.Equal("Psychologist Name", context.PsychologistInfo.FullName);
        Assert.Equal("Clinical", context.PsychologistInfo.Specialty);
    }

    [Fact]
    public async Task GetAsync_RejectsAuthenticatedUserOutsideAppointment()
    {
        var fixture = new Fixture();
        var access = fixture.CreateAccess(Guid.NewGuid());

        await Assert.ThrowsAsync<ForbiddenException>(() =>
            access.GetAsync(
                fixture.Appointment.AppointmentId,
                true,
                CancellationToken.None));
    }

    [Fact]
    public async Task GetAsync_DoesNotExposePatientlessAppointmentToUnassignedUser()
    {
        var fixture = new Fixture(patientAssigned: false);
        var access = fixture.CreateAccess(Guid.NewGuid());

        await Assert.ThrowsAsync<ForbiddenException>(() =>
            access.GetAsync(
                fixture.Appointment.AppointmentId,
                true,
                CancellationToken.None));
    }

    [Fact]
    public async Task EndVideoCallHandler_LeavesSessionRejoinableWhenBothParticipantsLeaveEarly()
    {
        var fixture = new Fixture();
        var session = CreateInProgressSession(
            fixture,
            fixture.Now.UtcDateTime.AddMinutes(-1));
        var sessionRepository = new StubVideoCallSessionRepository(session);
        var tracker = new InMemoryWaitingRoomTracker();
        var appointmentId = fixture.Appointment.AppointmentId;

        tracker.Register(
            appointmentId,
            fixture.ClientUserId,
            VideoCallParticipantRole.Client,
            "client-before-leave");
        tracker.Register(
            appointmentId,
            fixture.PsychologistUserId,
            VideoCallParticipantRole.Psychologist,
            "psychologist-before-leave");
        tracker.MarkCallStarted(appointmentId);

        var firstDeparture = tracker.Remove(appointmentId, "client-before-leave");
        var lastDeparture = tracker.Remove(appointmentId, "psychologist-before-leave");

        Assert.False(firstDeparture?.ShouldCompleteSession);
        Assert.True(lastDeparture?.ShouldCompleteSession);

        await CreateEndVideoCallHandler(fixture, sessionRepository).Handle(
            new EndVideoCallCommand(appointmentId),
            CancellationToken.None);

        Assert.False(sessionRepository.WasUpdated);
        Assert.Equal(VideoCallStatus.InProgress, session.Status);
        Assert.Null(session.CallEndedAtUtc);

        tracker.Register(
            appointmentId,
            fixture.ClientUserId,
            VideoCallParticipantRole.Client,
            "client-after-rejoin");
        var rejoinSnapshot = tracker.Register(
            appointmentId,
            fixture.PsychologistUserId,
            VideoCallParticipantRole.Psychologist,
            "psychologist-after-rejoin");
        session.RegisterWaitingArrival(
            fixture.ClientUserId,
            fixture.Now.UtcDateTime);
        session.RegisterWaitingArrival(
            fixture.PsychologistUserId,
            fixture.Now.UtcDateTime);
        tracker.MarkCallStarted(appointmentId);

        Assert.True(rejoinSnapshot.BothParticipantsPresent);
        Assert.Equal(VideoCallStatus.InProgress, session.Status);
    }

    [Fact]
    public void DisconnectingOneParticipantBeforeEndDoesNotCompleteSession()
    {
        var fixture = new Fixture();
        var session = CreateInProgressSession(
            fixture,
            fixture.Now.UtcDateTime.AddMinutes(-1));
        var tracker = new InMemoryWaitingRoomTracker();
        var appointmentId = fixture.Appointment.AppointmentId;

        tracker.Register(
            appointmentId,
            fixture.ClientUserId,
            VideoCallParticipantRole.Client,
            "client-before-reload");
        tracker.Register(
            appointmentId,
            fixture.PsychologistUserId,
            VideoCallParticipantRole.Psychologist,
            "psychologist-stays");
        tracker.MarkCallStarted(appointmentId);

        var departure = tracker.Remove(appointmentId, "client-before-reload");
        var rejoinSnapshot = tracker.Register(
            appointmentId,
            fixture.ClientUserId,
            VideoCallParticipantRole.Client,
            "client-after-reload");
        session.RegisterWaitingArrival(
            fixture.ClientUserId,
            fixture.Now.UtcDateTime);

        Assert.False(departure?.ShouldCompleteSession);
        Assert.True(rejoinSnapshot.BothParticipantsPresent);
        Assert.Equal(VideoCallStatus.InProgress, session.Status);
    }

    [Fact]
    public async Task EndVideoCallHandler_LeavesSessionActiveOneMinuteBeforeScheduledEnd()
    {
        var scheduledEnd = new DateTimeOffset(
            2026,
            11,
            30,
            16,
            55,
            0,
            TimeSpan.Zero);
        var fixture = new Fixture(
            now: scheduledEnd.AddMinutes(-1),
            scheduledEndUtc: scheduledEnd);
        var session = CreateInProgressSession(
            fixture,
            fixture.Now.UtcDateTime.AddMinutes(-1));
        var sessionRepository = new StubVideoCallSessionRepository(session);

        await CreateEndVideoCallHandler(fixture, sessionRepository).Handle(
            new EndVideoCallCommand(fixture.Appointment.AppointmentId),
            CancellationToken.None);

        Assert.False(sessionRepository.WasUpdated);
        Assert.Equal(VideoCallStatus.InProgress, session.Status);
        Assert.Null(session.CallEndedAtUtc);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(60)]
    public async Task EndVideoCallHandler_CompletesSessionAtOrAfterScheduledEnd(
        int secondsAfterEnd)
    {
        var scheduledEnd = new DateTimeOffset(
            2026,
            11,
            30,
            16,
            55,
            0,
            TimeSpan.Zero);
        var fixture = new Fixture(
            now: scheduledEnd.AddSeconds(secondsAfterEnd),
            scheduledEndUtc: scheduledEnd);
        var session = CreateInProgressSession(
            fixture,
            scheduledEnd.AddMinutes(-1).UtcDateTime);
        var sessionRepository = new StubVideoCallSessionRepository(session);

        await CreateEndVideoCallHandler(fixture, sessionRepository).Handle(
            new EndVideoCallCommand(fixture.Appointment.AppointmentId),
            CancellationToken.None);

        Assert.True(sessionRepository.WasUpdated);
        Assert.Equal(VideoCallStatus.Completed, session.Status);
        Assert.Equal(fixture.Now.UtcDateTime, session.CallEndedAtUtc);
    }

    [Fact]
    public async Task GetAsync_RejectsCancelledAppointmentForReentry()
    {
        var fixture = new Fixture();
        fixture.Appointment.Cancel();

        await Assert.ThrowsAsync<BusinessRuleException>(() =>
            fixture.CreateAccess(fixture.ClientUserId)
                .GetAsync(
                    fixture.Appointment.AppointmentId,
                    true,
                    CancellationToken.None));
    }

    private static VideoCallSession CreateInProgressSession(
        Fixture fixture,
        DateTime callStartUtc)
    {
        var session = VideoCallSession.Create(
            fixture.Appointment.AppointmentId,
            fixture.ClientUserId,
            fixture.PsychologistUserId);
        session.RegisterWaitingArrival(
            fixture.ClientUserId,
            callStartUtc.AddSeconds(-2));
        session.RegisterWaitingArrival(
            fixture.PsychologistUserId,
            callStartUtc.AddSeconds(-1));
        session.StartCall(callStartUtc);
        return session;
    }

    private static EndVideoCallHandler CreateEndVideoCallHandler(
        Fixture fixture,
        StubVideoCallSessionRepository sessionRepository) =>
        new(
            fixture.CreateAccess(fixture.ClientUserId),
            sessionRepository,
            new FixedTimeProvider(fixture.Now));

    private sealed class Fixture
    {
        private readonly Guid _tenantId = Guid.NewGuid();
        private readonly DateTimeOffset _now;
        private readonly DateTimeOffset _scheduledEndUtc;

        public Guid ClientUserId { get; } = Guid.NewGuid();
        public Guid PsychologistUserId { get; } = Guid.NewGuid();
        public Appointment Appointment { get; }
        public DateTimeOffset Now => _now;

        public Fixture(
            bool patientAssigned = true,
            DateTimeOffset? now = null,
            DateTimeOffset? scheduledEndUtc = null)
        {
            _now = now ?? new DateTimeOffset(
                2026,
                11,
                30,
                16,
                0,
                0,
                TimeSpan.Zero);
            _scheduledEndUtc = scheduledEndUtc ?? _now.AddMinutes(55);
            Appointment = PsyLink.Domain.Clinical.Appointment.Schedule(
                Guid.NewGuid(),
                patientAssigned ? Guid.NewGuid() : null,
                _tenantId,
                new DateOnly(2026, 11, 30),
                new TimeOnly(10, 0),
                new TimeOnly(11, 0));
            Appointment.Confirm();
            Appointment.Psychologist = new Psychologist
            {
                UserId = PsychologistUserId,
                User = new User
                {
                    UserId = PsychologistUserId,
                    FirstName = "Psychologist",
                    LastName = "Name"
                },
                Specialty = new Specialty
                {
                    SpecialtyName = "Clinical"
                }
            };

            if (patientAssigned)
            {
                Appointment.Patient = new Patient
                {
                    UserId = ClientUserId,
                    User = new User
                    {
                        UserId = ClientUserId,
                        FirstName = "Client",
                        LastName = "Name"
                    }
                };
            }
        }

        public VideoCallAppointmentAccess CreateAccess(Guid userId) =>
            new(
                new StubAppointmentRepository(Appointment),
                new StubCurrentUserService(userId, _tenantId),
                new StubSchedulePolicy(
                    new VideoCallSchedule(
                        _scheduledEndUtc.AddMinutes(-60),
                        _scheduledEndUtc)),
                new FixedTimeProvider(_now));
    }

    private sealed class StubCurrentUserService(Guid userId, Guid tenantId)
        : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId => userId;
        public Guid? TenantId => tenantId;
        public string? RoleName => RoleNames.Patient;
    }

    private sealed class StubSchedulePolicy(VideoCallSchedule schedule)
        : IVideoCallSchedulePolicy
    {
        public VideoCallSchedule GetSchedule(Appointment appointment) => schedule;

        public bool IsWithinJoinWindow(Appointment appointment, DateTimeOffset utcNow) =>
            utcNow >= schedule.ScheduledStartUtc.AddMinutes(-15) &&
            utcNow < schedule.ScheduledEndUtc;
    }

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
    }

    private sealed class StubVideoCallSessionRepository(VideoCallSession session)
        : IVideoCallSessionRepository
    {
        public bool WasUpdated { get; private set; }

        public Task<VideoCallSession?> GetByAppointmentIdAsync(
            Guid appointmentId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<VideoCallSession?>(
                session.AppointmentId == appointmentId ? session : null);

        public Task AddAsync(
            VideoCallSession newSession,
            CancellationToken cancellationToken = default) =>
            Task.CompletedTask;

        public Task UpdateAsync(
            VideoCallSession updatedSession,
            CancellationToken cancellationToken = default)
        {
            WasUpdated = true;
            return Task.CompletedTask;
        }
    }

    private sealed class StubAppointmentRepository(Appointment appointment)
        : IAppointmentRepository
    {
        public Task<Appointment?> GetByIdAsync(
            Guid appointmentId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<Appointment?>(
                appointment.AppointmentId == appointmentId ? appointment : null);

        public Task<Appointment?> GetByIdForTenantAsync(
            Guid appointmentId,
            Guid? tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<Appointment?>(
                appointment.AppointmentId == appointmentId &&
                (tenantId is null || tenantId == appointment.TenantId)
                    ? appointment
                    : null);

        public Task<bool> HasOverlapAsync(
            Guid psychologistId,
            DateOnly dateAt,
            TimeOnly startsAt,
            TimeOnly endsAt,
            Guid? excludingAppointmentId = null,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<IReadOnlyList<Appointment>> GetByPsychologistAndDateRangeAsync(
            Guid psychologistId,
            DateOnly dateFrom,
            DateOnly dateTo,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<(IReadOnlyList<Appointment> Items, int TotalCount)>
            GetByTenantWithPatientSearchAsync(
                Guid? tenantId,
                string? patientSearch,
                Guid? patientId,
                Guid? psychologistId,
                DateOnly? dateFrom,
                DateOnly? dateTo,
                TimeOnly? timeFrom,
                TimeOnly? timeTo,
                bool includeCancelled,
                int page,
                int pageSize,
                bool descending,
                CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<(IReadOnlyList<Appointment> Items, int TotalCount)>
            SearchCompletedVideoCallAppointmentsAsync(
                Guid tenantId,
                Guid psychologistUserId,
                string? patientName,
                string? patientEmail,
                DateOnly? dateAt,
                int page,
                int pageSize,
                CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<bool> HasCompletedVideoCallSessionAsync(
            Guid appointmentId,
            Guid patientUserId,
            Guid psychologistUserId,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<IReadOnlyList<Appointment>> GetByPatientAndTenantAsync(
            Guid patientId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<bool> HasActiveCareRelationshipAsync(
            Guid patientId,
            Guid psychologistUserId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<bool> AddIfNoOverlapAsync(
            Appointment appointment,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task<bool> UpdateIfNoOverlapAsync(
            Appointment appointment,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();
    }
}
