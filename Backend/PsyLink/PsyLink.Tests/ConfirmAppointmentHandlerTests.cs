using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Appointments.Services.Commands;
using PsyLink.Application.Features.Appointments.Services.Handlers.ConfirmAppointment;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Common;
using PsyLink.Domain.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class ConfirmAppointmentHandlerTests
{
    [Theory]
    [InlineData(RoleNames.Patient, true)]
    [InlineData(RoleNames.Psychologist, true)]
    public async Task Handle_ConfirmsAppointmentForEitherAssignedParticipant(
        string roleName,
        bool isAssignedParticipant)
    {
        var fixture = new Fixture(roleName, isAssignedParticipant);
        var handler = fixture.CreateHandler();

        var response = await handler.Handle(
            new ConfirmAppointmentCommand(fixture.Appointment.AppointmentId),
            CancellationToken.None);

        Assert.Equal(AppointmentStatus.Confirmed, fixture.Appointment.Status);
        Assert.Equal(AppointmentStatus.Confirmed, response.Status);
    }

    [Fact]
    public async Task Handle_RejectsUserNotAssignedToAppointment()
    {
        var fixture = new Fixture(RoleNames.Patient, isAssignedParticipant: false);
        var handler = fixture.CreateHandler();

        await Assert.ThrowsAsync<ForbiddenException>(() =>
            handler.Handle(
                new ConfirmAppointmentCommand(fixture.Appointment.AppointmentId),
                CancellationToken.None));

        Assert.Equal(AppointmentStatus.Pending, fixture.Appointment.Status);
    }

    [Fact]
    public async Task Handle_AllowsAssignedParticipantToRepeatConfirmation()
    {
        var fixture = new Fixture(RoleNames.Patient, isAssignedParticipant: true);
        fixture.Appointment.Confirm();
        var handler = fixture.CreateHandler();

        var response = await handler.Handle(
            new ConfirmAppointmentCommand(fixture.Appointment.AppointmentId),
            CancellationToken.None);

        Assert.Equal(AppointmentStatus.Confirmed, response.Status);
    }

    [Fact]
    public async Task Handle_RejectsCancelledAppointment()
    {
        var fixture = new Fixture(RoleNames.Patient, isAssignedParticipant: true);
        fixture.Appointment.Cancel();
        var handler = fixture.CreateHandler();

        await Assert.ThrowsAsync<DomainException>(() =>
            handler.Handle(
                new ConfirmAppointmentCommand(fixture.Appointment.AppointmentId),
                CancellationToken.None));
    }

    private sealed class Fixture
    {
        private readonly Guid _tenantId = Guid.NewGuid();
        private readonly Guid _patientUserId = Guid.NewGuid();
        private readonly Guid _psychologistUserId = Guid.NewGuid();
        private readonly TestCurrentUser _currentUser;

        public Appointment Appointment { get; }

        public Fixture(string roleName, bool isAssignedParticipant)
        {
            var patient = new Patient
            {
                PatientId = Guid.NewGuid(),
                UserId = _patientUserId,
                TenantId = _tenantId,
                BirthDate = new DateOnly(1990, 1, 1),
                User = new User
                {
                    UserId = _patientUserId,
                    FirstName = "Patient",
                    LastName = "Example"
                }
            };
            var psychologist = new Psychologist
            {
                PsychologistId = Guid.NewGuid(),
                UserId = _psychologistUserId,
                TenantId = _tenantId,
                User = new User
                {
                    UserId = _psychologistUserId,
                    FirstName = "Psychologist",
                    LastName = "Example"
                }
            };
            Appointment = PsyLink.Domain.Clinical.Appointment.Schedule(
                psychologist.PsychologistId,
                patient.PatientId,
                _tenantId,
                new DateOnly(2026, 12, 1),
                new TimeOnly(10, 0),
                new TimeOnly(11, 0));
            Appointment.Patient = patient;
            Appointment.Psychologist = psychologist;
            var userId = !isAssignedParticipant
                ? Guid.NewGuid()
                : roleName == RoleNames.Patient
                    ? _patientUserId
                    : _psychologistUserId;
            _currentUser = new TestCurrentUser(
                userId,
                _tenantId,
                roleName);
        }

        public ConfirmAppointmentHandler CreateHandler() =>
            new(new StubAppointmentRepository(Appointment), _currentUser);
    }

    private sealed class TestCurrentUser(
        Guid userId,
        Guid tenantId,
        string roleName) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = userId;
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName { get; } = roleName;
    }

    private sealed class StubAppointmentRepository(Appointment appointment)
        : IAppointmentRepository
    {
        public Task<Appointment?> GetByIdForTenantAsync(
            Guid appointmentId,
            Guid? tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<Appointment?>(
                appointment.AppointmentId == appointmentId &&
                (tenantId is null || tenantId == appointment.TenantId)
                    ? appointment
                    : null);

        public Task<Appointment?> GetByIdAsync(
            Guid appointmentId,
            CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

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
