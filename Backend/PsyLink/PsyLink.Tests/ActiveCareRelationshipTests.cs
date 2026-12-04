using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using Xunit;

namespace PsyLink.Tests;

public sealed class ActiveCareRelationshipTests
{
    [Fact]
    public async Task FutureAppointmentDoesNotOverrideLatestStartedAppointment()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var patientId = Guid.NewGuid();
        var psychologistAUserId = Guid.NewGuid();
        var psychologistBUserId = Guid.NewGuid();
        var psychologistAId = Guid.NewGuid();
        var psychologistBId = Guid.NewGuid();
        var fixedTime = new FixedTimeProvider(
            new DateTimeOffset(2026, 12, 4, 8, 0, 0, TimeSpan.Zero));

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
            var patientUser = CreateUser(Guid.NewGuid(), tenantId, role);
            var psychologistAUser = CreateUser(psychologistAUserId, tenantId, role);
            var psychologistBUser = CreateUser(psychologistBUserId, tenantId, role);
            var patient = new Patient
            {
                PatientId = patientId,
                UserId = patientUser.UserId,
                TenantId = tenantId,
                BirthDate = new DateOnly(1990, 1, 1),
                User = patientUser,
                Tenant = tenant
            };
            var psychologistA = new Psychologist
            {
                PsychologistId = psychologistAId,
                UserId = psychologistAUserId,
                TenantId = tenantId,
                SpecialtyId = specialty.SpecialtyId,
                LicenseNumber = "A",
                User = psychologistAUser,
                Tenant = tenant,
                Specialty = specialty
            };
            var psychologistB = new Psychologist
            {
                PsychologistId = psychologistBId,
                UserId = psychologistBUserId,
                TenantId = tenantId,
                SpecialtyId = specialty.SpecialtyId,
                LicenseNumber = "B",
                User = psychologistBUser,
                Tenant = tenant,
                Specialty = specialty
            };

            var latestStarted = Appointment.Schedule(
                psychologistAId,
                patientId,
                tenantId,
                new DateOnly(2026, 12, 4),
                new TimeOnly(1, 40),
                new TimeOnly(2, 40));
            latestStarted.Confirm();
            var futureB = Appointment.Schedule(
                psychologistBId,
                patientId,
                tenantId,
                new DateOnly(2026, 12, 6),
                new TimeOnly(0, 0),
                new TimeOnly(1, 0));
            var cancelledRecent = Appointment.Schedule(
                psychologistBId,
                patientId,
                tenantId,
                new DateOnly(2026, 12, 5),
                new TimeOnly(12, 0),
                new TimeOnly(13, 0));
            cancelledRecent.Cancel();

            context.AddRange(
                tenant,
                role,
                specialty,
                patientUser,
                psychologistAUser,
                psychologistBUser,
                patient,
                psychologistA,
                psychologistB,
                latestStarted,
                futureB,
                cancelledRecent);
            await context.SaveChangesAsync();
        }

        await using var verifyContext = CreateContext(databaseName, tenantId);
        var appointmentRepository =
            new AppointmentRepository(verifyContext, fixedTime);
        var patientRepository =
            new PatientRepository(verifyContext, fixedTime);

        Assert.True(await appointmentRepository.HasActiveCareRelationshipAsync(
            patientId,
            psychologistAUserId,
            tenantId));
        Assert.False(await appointmentRepository.HasActiveCareRelationshipAsync(
            patientId,
            psychologistBUserId,
            tenantId));

        var aResult = await patientRepository.SearchByTenantAsync(
            tenantId,
            null,
            null,
            1,
            20,
            "firstName",
            "asc",
            psychologistAUserId);
        Assert.Equal(1, aResult.TotalCount);

        var bResult = await patientRepository.SearchByTenantAsync(
            tenantId,
            null,
            null,
            1,
            20,
            "firstName",
            "asc",
            psychologistBUserId);
        Assert.Equal(0, bResult.TotalCount);
    }

    [Fact]
    public void CancelledAndFutureAppointmentsDoNotCountAsOccurred()
    {
        var now = new FixedTimeProvider(
            new DateTimeOffset(2026, 12, 4, 8, 0, 0, TimeSpan.Zero));
        var (localDate, localTime) =
            ActiveCareRelationshipRule.GetLocalNow(now);

        var cancelled = Appointment.Schedule(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2026, 12, 5),
            new TimeOnly(12, 0),
            new TimeOnly(13, 0));
        cancelled.Cancel();

        var future = Appointment.Schedule(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2026, 12, 6),
            new TimeOnly(0, 0),
            new TimeOnly(1, 0));

        Assert.False(ActiveCareRelationshipRule.OccurredBy(
            cancelled,
            localDate,
            localTime));
        Assert.False(ActiveCareRelationshipRule.OccurredBy(
            future,
            localDate,
            localTime));
    }

    private static ApplicationDbContext CreateContext(
        string databaseName,
        Guid tenantId)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(
            options,
            new TestCurrentUser(tenantId));
    }

    private static User CreateUser(
        Guid userId,
        Guid tenantId,
        Role role) =>
        new()
        {
            UserId = userId,
            TenantId = tenantId,
            RoleId = role.RoleId,
            Role = role,
            Email = $"{userId}@example.com",
            PasswordHash = "hash",
            FirstName = "Test",
            LastName = "User",
            Active = true
        };

    private sealed class TestCurrentUser(Guid? tenantId) : ICurrentUserService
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
