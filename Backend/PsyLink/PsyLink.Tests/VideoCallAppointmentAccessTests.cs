using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.VideoCalls.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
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

    private sealed class Fixture
    {
        private readonly Guid _tenantId = Guid.NewGuid();
        private readonly DateTimeOffset _now = new(2026, 11, 30, 16, 0, 0, TimeSpan.Zero);

        public Guid ClientUserId { get; } = Guid.NewGuid();
        public Guid PsychologistUserId { get; } = Guid.NewGuid();
        public Appointment Appointment { get; }

        public Fixture(bool patientAssigned = true)
        {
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
                        _now.AddMinutes(-5),
                        _now.AddMinutes(55))),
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
            utcNow <= schedule.ScheduledEndUtc;
    }

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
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
                int page,
                int pageSize,
                bool descending,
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
