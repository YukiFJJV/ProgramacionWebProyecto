using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using Xunit;

namespace PsyLink.Tests;

public sealed class AppointmentRepositorySearchTests
{
    [Fact]
    public async Task SearchesOnlyAppointmentsWithStartedAndCompletedCallsForTheActivePsychologist()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var otherTenantId = Guid.NewGuid();
        var psychologistId = Guid.NewGuid();
        var otherPsychologistId = Guid.NewGuid();
        var date = new DateOnly(2026, 12, 4);
        var fixedTime = new FixedTimeProvider(
            new DateTimeOffset(2026, 12, 4, 14, 0, 0, TimeSpan.Zero));
        Guid validAppointmentId;
        Guid validPatientUserId;
        Guid psychologistUserId;
        Guid inProgressAppointmentId;
        Guid inProgressPatientUserId;
        Guid endedWithoutStartAppointmentId;
        Guid endedWithoutStartPatientUserId;
        string validPatientEmail;

        await using (var context = CreateContext(databaseName, tenantId))
        {
            var tenant = CreateTenant(tenantId);
            var otherTenant = CreateTenant(otherTenantId);
            var role = new Role
            {
                RoleId = Guid.NewGuid(),
                Name = RoleNames.Psychologist
            };
            var specialty = new Specialty
            {
                SpecialtyId = Guid.NewGuid(),
                SpecialtyName = "General"
            };
            var psychologistUser = CreateUser(
                Guid.NewGuid(),
                tenantId,
                role,
                "Psychologist",
                "One");
            psychologistUserId = psychologistUser.UserId;
            var otherPsychologistUser = CreateUser(
                Guid.NewGuid(),
                tenantId,
                role,
                "Psychologist",
                "Two");
            var psychologist = CreatePsychologist(
                psychologistId,
                tenantId,
                psychologistUser,
                tenant,
                specialty);
            var otherPsychologist = CreatePsychologist(
                otherPsychologistId,
                tenantId,
                otherPsychologistUser,
                tenant,
                specialty);
            var otherTenantPsychologistUser = CreateUser(
                Guid.NewGuid(),
                otherTenantId,
                role,
                "Psychologist",
                "Other");
            var otherTenantPsychologist = CreatePsychologist(
                Guid.NewGuid(),
                otherTenantId,
                otherTenantPsychologistUser,
                otherTenant,
                specialty);

            var adaUser = CreateUser(Guid.NewGuid(), tenantId, role, "Ada", "Lovelace");
            var ada = CreatePatient(tenantId, adaUser, tenant);
            var olderOtherPsychologistAppointment = CreateConfirmedAppointment(
                tenantId,
                otherPsychologist,
                ada,
                date.AddDays(-1),
                new TimeOnly(9, 0));
            var validAppointment = CreateConfirmedAppointment(
                tenantId,
                psychologist,
                ada,
                date,
                new TimeOnly(7, 0));
            validAppointmentId = validAppointment.AppointmentId;
            validPatientUserId = adaUser.UserId;
            validPatientEmail = adaUser.Email;

            var inProgressPatient = CreatePatientWithAppointment(
                tenantId,
                tenant,
                role,
                psychologist,
                date,
                new TimeOnly(6, 0),
                "Bea");
            var endedWithoutStartPatient = CreatePatientWithAppointment(
                tenantId,
                tenant,
                role,
                psychologist,
                date,
                new TimeOnly(5, 0),
                "Cal");
            var noCallPatient = CreatePatientWithAppointment(
                tenantId,
                tenant,
                role,
                psychologist,
                date,
                new TimeOnly(4, 0),
                "Dee");
            var cancelledPatient = CreatePatientWithAppointment(
                tenantId,
                tenant,
                role,
                psychologist,
                date,
                new TimeOnly(3, 0),
                "Eli",
                cancelled: true);
            var otherTenantPatientUser = CreateUser(
                Guid.NewGuid(),
                otherTenantId,
                role,
                "Finn",
                "Other");
            var otherTenantPatient = CreatePatient(
                otherTenantId,
                otherTenantPatientUser,
                otherTenant);
            var otherTenantAppointment = CreateConfirmedAppointment(
                otherTenantId,
                otherTenantPsychologist,
                otherTenantPatient,
                date,
                new TimeOnly(2, 0));

            var startedAt = new DateTime(2026, 12, 4, 7, 0, 0, DateTimeKind.Utc);
            var completedSession = CreateCompletedSession(
                validAppointment,
                adaUser.UserId,
                psychologistUser.UserId,
                startedAt);
            var otherPsychologistSession = CreateCompletedSession(
                olderOtherPsychologistAppointment,
                adaUser.UserId,
                otherPsychologistUser.UserId,
                startedAt.AddDays(-1));
            var inProgressSession = VideoCallSession.Create(
                inProgressPatient.Appointment.AppointmentId,
                inProgressPatient.User.UserId,
                psychologistUser.UserId);
            inProgressAppointmentId =
                inProgressPatient.Appointment.AppointmentId;
            inProgressPatientUserId = inProgressPatient.User.UserId;
            inProgressSession.RegisterWaitingArrival(
                inProgressPatient.User.UserId,
                startedAt.AddMinutes(-2));
            inProgressSession.RegisterWaitingArrival(
                psychologistUser.UserId,
                startedAt.AddMinutes(-1));
            inProgressSession.StartCall(startedAt);
            var endedWithoutStartSession = VideoCallSession.Create(
                endedWithoutStartPatient.Appointment.AppointmentId,
                endedWithoutStartPatient.User.UserId,
                psychologistUser.UserId);
            endedWithoutStartAppointmentId =
                endedWithoutStartPatient.Appointment.AppointmentId;
            endedWithoutStartPatientUserId =
                endedWithoutStartPatient.User.UserId;
            endedWithoutStartSession.EndCall(startedAt.AddMinutes(30));
            var cancelledSession = CreateCompletedSession(
                cancelledPatient.Appointment,
                cancelledPatient.User.UserId,
                psychologistUser.UserId,
                startedAt.AddHours(-4));
            var otherTenantSession = CreateCompletedSession(
                otherTenantAppointment,
                otherTenantPatientUser.UserId,
                otherTenantPsychologistUser.UserId,
                startedAt.AddHours(-5));

            context.AddRange(
                tenant,
                otherTenant,
                role,
                specialty,
                psychologistUser,
                otherPsychologistUser,
                otherTenantPsychologistUser,
                psychologist,
                otherPsychologist,
                otherTenantPsychologist,
                adaUser,
                ada,
                olderOtherPsychologistAppointment,
                validAppointment,
                inProgressPatient.User,
                inProgressPatient.Patient,
                inProgressPatient.Appointment,
                endedWithoutStartPatient.User,
                endedWithoutStartPatient.Patient,
                endedWithoutStartPatient.Appointment,
                noCallPatient.User,
                noCallPatient.Patient,
                noCallPatient.Appointment,
                cancelledPatient.User,
                cancelledPatient.Patient,
                cancelledPatient.Appointment,
                otherTenantPatientUser,
                otherTenantPatient,
                otherTenantAppointment,
                completedSession,
                otherPsychologistSession,
                inProgressSession,
                endedWithoutStartSession,
                cancelledSession,
                otherTenantSession);
            await context.SaveChangesAsync();
        }

        await using var verifyContext = CreateContext(databaseName, tenantId);
        var repository = new AppointmentRepository(verifyContext, fixedTime);

        Assert.True(await repository.HasCompletedVideoCallSessionAsync(
            validAppointmentId,
            validPatientUserId,
            psychologistUserId));
        Assert.False(await repository.HasCompletedVideoCallSessionAsync(
            validAppointmentId,
            Guid.NewGuid(),
            psychologistUserId));
        Assert.False(await repository.HasCompletedVideoCallSessionAsync(
            inProgressAppointmentId,
            inProgressPatientUserId,
            psychologistUserId));
        Assert.False(await repository.HasCompletedVideoCallSessionAsync(
            endedWithoutStartAppointmentId,
            endedWithoutStartPatientUserId,
            psychologistUserId));

        var byNameAndDate = await repository.SearchCompletedVideoCallAppointmentsAsync(
            tenantId,
            GetPsychologistUserId(verifyContext, psychologistId),
            "Ada",
            null,
            date,
            1,
            20);
        Assert.Equal(1, byNameAndDate.TotalCount);
        Assert.Equal(validAppointmentId, Assert.Single(byNameAndDate.Items).AppointmentId);

        var byEmail = await repository.SearchCompletedVideoCallAppointmentsAsync(
            tenantId,
            GetPsychologistUserId(verifyContext, psychologistId),
            null,
            validPatientEmail,
            null,
            1,
            20);
        Assert.Equal(validAppointmentId, Assert.Single(byEmail.Items).AppointmentId);
    }

    [Fact]
    public async Task FiltersByPatientNameDateAndStartTimeAndIncludesCancelledOnRequest()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var psychologistId = Guid.NewGuid();
        var date = new DateOnly(2026, 12, 4);

        await using (var context = CreateContext(databaseName, tenantId))
        {
            var tenant = new Tenant
            {
                TenantId = tenantId,
                Name = "Tenant",
                Active = true
            };
            var role = new Role
            {
                RoleId = Guid.NewGuid(),
                Name = RoleNames.Psychologist
            };
            var specialty = new Specialty
            {
                SpecialtyId = Guid.NewGuid(),
                SpecialtyName = "General"
            };
            var adaUser = CreateUser(Guid.NewGuid(), tenantId, role, "Ada", "Lovelace");
            var graceUser = CreateUser(Guid.NewGuid(), tenantId, role, "Grace", "Hopper");
            var ada = CreatePatient(tenantId, adaUser, tenant);
            var grace = CreatePatient(tenantId, graceUser, tenant);
            var psychologistUser = CreateUser(
                Guid.NewGuid(),
                tenantId,
                role,
                "Psychologist",
                "User");
            var psychologist = new Psychologist
            {
                PsychologistId = psychologistId,
                UserId = psychologistUser.UserId,
                TenantId = tenantId,
                SpecialtyId = specialty.SpecialtyId,
                LicenseNumber = "TEST",
                User = psychologistUser,
                Tenant = tenant,
                Specialty = specialty
            };

            var morning = CreateAppointment(tenantId, psychologist, ada, date, new TimeOnly(9, 0));
            var cancelled = CreateAppointment(tenantId, psychologist, ada, date, new TimeOnly(10, 0));
            cancelled.Cancel();
            var last = CreateAppointment(tenantId, psychologist, ada, date, new TimeOnly(11, 0));
            var nextDay = CreateAppointment(
                tenantId,
                psychologist,
                grace,
                date.AddDays(1),
                new TimeOnly(10, 0));

            context.AddRange(
                tenant,
                role,
                specialty,
                adaUser,
                graceUser,
                psychologistUser,
                ada,
                grace,
                psychologist,
                morning,
                cancelled,
                last,
                nextDay);
            await context.SaveChangesAsync();
        }

        await using var verifyContext = CreateContext(databaseName, tenantId);
        var repository = new AppointmentRepository(verifyContext);

        var combined = await repository.GetByTenantWithPatientSearchAsync(
            tenantId,
            "Ada Lovelace",
            null,
            psychologistId,
            date,
            date,
            new TimeOnly(9, 0),
            new TimeOnly(11, 0),
            true,
            1,
            20,
            false);
        Assert.Equal(3, combined.TotalCount);
        Assert.Contains(combined.Items, appointment => appointment.Status == AppointmentStatus.Cancelled);

        var withoutCancelled = await repository.GetByTenantWithPatientSearchAsync(
            tenantId,
            "Lovelace",
            null,
            psychologistId,
            date,
            date,
            null,
            null,
            false,
            1,
            20,
            false);
        Assert.Equal(2, withoutCancelled.TotalCount);

        var byTimeOnly = await repository.GetByTenantWithPatientSearchAsync(
            tenantId,
            null,
            null,
            psychologistId,
            null,
            null,
            new TimeOnly(10, 0),
            new TimeOnly(10, 0),
            true,
            1,
            20,
            false);
        Assert.Equal(2, byTimeOnly.TotalCount);

        var byDateOnly = await repository.GetByTenantWithPatientSearchAsync(
            tenantId,
            null,
            null,
            psychologistId,
            date.AddDays(1),
            date.AddDays(1),
            null,
            null,
            true,
            1,
            20,
            false);
        Assert.Single(byDateOnly.Items);
        Assert.Equal("Grace", byDateOnly.Items[0].Patient?.User.FirstName);
    }

    private static ApplicationDbContext CreateContext(string databaseName, Guid tenantId)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(options, new TestCurrentUser(tenantId));
    }

    private static User CreateUser(
        Guid userId,
        Guid tenantId,
        Role role,
        string firstName,
        string lastName) =>
        new()
        {
            UserId = userId,
            TenantId = tenantId,
            RoleId = role.RoleId,
            Role = role,
            Email = $"{userId}@example.com",
            PasswordHash = "hash",
            FirstName = firstName,
            LastName = lastName,
            Active = true
        };

    private static Patient CreatePatient(Guid tenantId, User user, Tenant tenant) =>
        new()
        {
            PatientId = Guid.NewGuid(),
            UserId = user.UserId,
            TenantId = tenantId,
            BirthDate = new DateOnly(1990, 1, 1),
            User = user,
            Tenant = tenant
        };

    private static Appointment CreateAppointment(
        Guid tenantId,
        Psychologist psychologist,
        Patient patient,
        DateOnly date,
        TimeOnly startsAt)
    {
        var appointment = Appointment.Schedule(
            psychologist.PsychologistId,
            patient.PatientId,
            tenantId,
            date,
            startsAt,
            startsAt.AddHours(1));
        appointment.Psychologist = psychologist;
        appointment.Patient = patient;
        return appointment;
    }

    private static Tenant CreateTenant(Guid tenantId) =>
        new()
        {
            TenantId = tenantId,
            Name = "Tenant",
            Active = true
        };

    private static Psychologist CreatePsychologist(
        Guid psychologistId,
        Guid tenantId,
        User user,
        Tenant tenant,
        Specialty specialty) =>
        new()
        {
            PsychologistId = psychologistId,
            UserId = user.UserId,
            TenantId = tenantId,
            SpecialtyId = specialty.SpecialtyId,
            LicenseNumber = psychologistId.ToString(),
            User = user,
            Tenant = tenant,
            Specialty = specialty
        };

    private static Appointment CreateConfirmedAppointment(
        Guid tenantId,
        Psychologist psychologist,
        Patient patient,
        DateOnly date,
        TimeOnly startsAt)
    {
        var appointment = CreateAppointment(
            tenantId,
            psychologist,
            patient,
            date,
            startsAt);
        appointment.Confirm();
        return appointment;
    }

    private static (
        User User,
        Patient Patient,
        Appointment Appointment) CreatePatientWithAppointment(
            Guid tenantId,
            Tenant tenant,
            Role role,
            Psychologist psychologist,
            DateOnly date,
            TimeOnly startsAt,
            string firstName,
            bool cancelled = false)
    {
        var user = CreateUser(
            Guid.NewGuid(),
            tenantId,
            role,
            firstName,
            "Patient");
        var patient = CreatePatient(tenantId, user, tenant);
        var appointment = CreateConfirmedAppointment(
            tenantId,
            psychologist,
            patient,
            date,
            startsAt);
        if (cancelled)
        {
            appointment.Cancel();
        }

        return (user, patient, appointment);
    }

    private static VideoCallSession CreateCompletedSession(
        Appointment appointment,
        Guid clientUserId,
        Guid psychologistUserId,
        DateTime startedAt)
    {
        var session = VideoCallSession.Create(
            appointment.AppointmentId,
            clientUserId,
            psychologistUserId);
        session.RegisterWaitingArrival(clientUserId, startedAt.AddMinutes(-2));
        session.RegisterWaitingArrival(psychologistUserId, startedAt.AddMinutes(-1));
        session.StartCall(startedAt);
        session.EndCall(startedAt.AddMinutes(20));
        return session;
    }

    private static Guid GetPsychologistUserId(
        ApplicationDbContext context,
        Guid psychologistId) =>
        context.Psychologists
            .Where(psychologist => psychologist.PsychologistId == psychologistId)
            .Select(psychologist => psychologist.UserId)
            .Single();

    private sealed class TestCurrentUser(Guid tenantId) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId => Guid.Empty;
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName => RoleNames.Psychologist;
    }

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
    }
}
