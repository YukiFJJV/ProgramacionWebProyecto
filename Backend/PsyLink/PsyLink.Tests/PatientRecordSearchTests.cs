using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.PatientRecords.Services.Handlers.GetRecordById;
using PsyLink.Application.Features.PatientRecords.Services.Handlers.SearchPatientRecords;
using PsyLink.Application.Features.PatientRecords.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using Xunit;

namespace PsyLink.Tests;

public sealed class PatientRecordSearchTests
{
    [Fact]
    public async Task SearchesAuthorizedRecordsByCaseInsensitiveNameAndEmailWithPagination()
    {
        var scenario = await SeedScenarioAsync();
        await using var context = CreateContext(scenario.DatabaseName);
        var timeProvider = CreateTimeProvider();
        var handler = new SearchPatientRecordsHandler(
            new PatientRecordRepository(context, timeProvider),
            new TestCurrentUser(
                scenario.PsychologistAUserId,
                scenario.TenantId,
                RoleNames.Psychologist));

        var firstPage = await handler.Handle(
            new SearchPatientRecordsQuery("ADA", 1, 1),
            CancellationToken.None);
        Assert.Equal(2, firstPage.TotalItems);
        Assert.Equal(2, firstPage.TotalPages);
        Assert.True(firstPage.HasNext);
        Assert.Equal("Byron", Assert.Single(firstPage.Items).PatientLastName);
        var secondPage = await handler.Handle(
            new SearchPatientRecordsQuery("ADA", 2, 1),
            CancellationToken.None);
        Assert.Equal("Lovelace", Assert.Single(secondPage.Items).PatientLastName);

        var byEmail = await handler.Handle(
            new SearchPatientRecordsQuery(
                scenario.AdaLovelaceEmail.ToUpperInvariant(),
                1,
                10),
            CancellationToken.None);
        var record = Assert.Single(byEmail.Items);
        Assert.Equal(scenario.AdaLovelaceRecordId, record.RecordId);
        Assert.Equal("Ada", record.PatientFirstName);
        Assert.Equal("Lovelace", record.PatientLastName);
        Assert.Equal(scenario.AdaLovelaceEmail, record.PatientEmail);

        var noMatches = await handler.Handle(
            new SearchPatientRecordsQuery("no-such-patient", 1, 10),
            CancellationToken.None);
        Assert.Empty(noMatches.Items);
        Assert.Equal(0, noMatches.TotalItems);
    }

    [Fact]
    public async Task SearchExcludesLostRelationshipsAndOtherTenants()
    {
        var scenario = await SeedScenarioAsync();
        await using var context = CreateContext(scenario.DatabaseName);
        var handler = new SearchPatientRecordsHandler(
            new PatientRecordRepository(context, CreateTimeProvider()),
            new TestCurrentUser(
                scenario.PsychologistAUserId,
                scenario.TenantId,
                RoleNames.Psychologist));

        var lostRelationship = await handler.Handle(
            new SearchPatientRecordsQuery("Mora", 1, 10),
            CancellationToken.None);
        Assert.Empty(lostRelationship.Items);

        var otherTenant = await handler.Handle(
            new SearchPatientRecordsQuery("Charlie", 1, 10),
            CancellationToken.None);
        Assert.Empty(otherTenant.Items);

        var noRelationship = await handler.Handle(
            new SearchPatientRecordsQuery("NoCare", 1, 10),
            CancellationToken.None);
        Assert.Empty(noRelationship.Items);
    }

    [Fact]
    public async Task DirectRecordLookupDeniesAccessAfterRelationshipMovesToAnotherPsychologist()
    {
        var scenario = await SeedScenarioAsync();
        await using var context = CreateContext(scenario.DatabaseName);
        var currentUser = new TestCurrentUser(
            scenario.PsychologistAUserId,
            scenario.TenantId,
            RoleNames.Psychologist);
        var handler = new GetRecordByIdHandler(
            new PatientRecordRepository(context, CreateTimeProvider()),
            new AppointmentRepository(context, CreateTimeProvider()),
            currentUser);

        await Assert.ThrowsAsync<
            PsyLink.Application.Common.Exceptions.ForbiddenException>(
            () => handler.Handle(
                new GetRecordByIdQuery(scenario.LostRelationshipRecordId),
                CancellationToken.None));
    }

    private static async Task<TestScenario> SeedScenarioAsync()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var otherTenantId = Guid.NewGuid();
        var psychologistAUserId = Guid.NewGuid();
        var adaLovelaceRecordId = Guid.NewGuid();
        var adaLovelaceEmail = "ada.lovelace@example.com";
        var now = new DateOnly(2026, 12, 4);
        var startedDate = now.AddDays(-1);
        await using var context = CreateContext(databaseName);

        var tenant = CreateTenant(tenantId);
        var otherTenant = CreateTenant(otherTenantId);
        var psychologistRole = CreateRole(RoleNames.Psychologist);
        var patientRole = CreateRole("Patient");
        var specialty = new Specialty
        {
            SpecialtyId = Guid.NewGuid(),
            SpecialtyName = "General"
        };
        var psychologistAUser = CreateUser(
            psychologistAUserId,
            tenantId,
            psychologistRole,
            "Psychologist",
            "A");
        var psychologistBUser = CreateUser(
            Guid.NewGuid(),
            tenantId,
            psychologistRole,
            "Psychologist",
            "B");
        var otherTenantPsychologistUser = CreateUser(
            Guid.NewGuid(),
            otherTenantId,
            psychologistRole,
            "Psychologist",
            "Other");
        var psychologistA = CreatePsychologist(
            tenantId,
            psychologistAUser,
            tenant,
            specialty);
        var psychologistB = CreatePsychologist(
            tenantId,
            psychologistBUser,
            tenant,
            specialty);
        var otherTenantPsychologist = CreatePsychologist(
            otherTenantId,
            otherTenantPsychologistUser,
            otherTenant,
            specialty);

        var adaLovelaceUser = CreateUser(
            Guid.NewGuid(),
            tenantId,
            patientRole,
            "Ada",
            "Lovelace",
            adaLovelaceEmail);
        var adaLovelace = CreatePatient(tenantId, adaLovelaceUser, tenant);
        var adaLovelaceRecord = CreateRecord(
            adaLovelaceRecordId,
            tenantId,
            adaLovelace);
        var adaByronUser = CreateUser(
            Guid.NewGuid(),
            tenantId,
            patientRole,
            "Ada",
            "Byron",
            "ada.byron@example.com");
        var adaByron = CreatePatient(tenantId, adaByronUser, tenant);
        var adaByronRecord = CreateRecord(Guid.NewGuid(), tenantId, adaByron);

        var lostRelationshipUser = CreateUser(
            Guid.NewGuid(),
            tenantId,
            patientRole,
            "Mora",
            "Patient",
            "mora@example.com");
        var lostRelationshipPatient =
            CreatePatient(tenantId, lostRelationshipUser, tenant);
        var lostRelationshipRecordId = Guid.NewGuid();
        var lostRelationshipRecord = CreateRecord(
            lostRelationshipRecordId,
            tenantId,
            lostRelationshipPatient);
        var noRelationshipUser = CreateUser(
            Guid.NewGuid(),
            tenantId,
            patientRole,
            "NoCare",
            "Patient",
            "nocare@example.com");
        var noRelationshipPatient =
            CreatePatient(tenantId, noRelationshipUser, tenant);
        var noRelationshipRecord = CreateRecord(
            Guid.NewGuid(),
            tenantId,
            noRelationshipPatient);

        var otherTenantPatientUser = CreateUser(
            Guid.NewGuid(),
            otherTenantId,
            patientRole,
            "Charlie",
            "OtherTenant",
            "charlie@example.com");
        var otherTenantPatient =
            CreatePatient(otherTenantId, otherTenantPatientUser, otherTenant);
        var otherTenantRecord = CreateRecord(
            Guid.NewGuid(),
            otherTenantId,
            otherTenantPatient);

        var appointments = new[]
        {
            CreateAppointment(
                psychologistA,
                adaLovelace,
                tenantId,
                startedDate,
                new TimeOnly(9, 0)),
            CreateAppointment(
                psychologistB,
                adaLovelace,
                tenantId,
                now.AddDays(1),
                new TimeOnly(9, 0)),
            CreateAppointment(
                psychologistA,
                adaByron,
                tenantId,
                startedDate,
                new TimeOnly(10, 0)),
            CreateAppointment(
                psychologistB,
                adaByron,
                tenantId,
                now.AddDays(1),
                new TimeOnly(10, 0)),
            CreateAppointment(
                psychologistA,
                lostRelationshipPatient,
                tenantId,
                startedDate,
                new TimeOnly(9, 0)),
            CreateAppointment(
                psychologistB,
                lostRelationshipPatient,
                tenantId,
                now,
                new TimeOnly(7, 30)),
            CreateAppointment(
                otherTenantPsychologist,
                otherTenantPatient,
                otherTenantId,
                startedDate,
                new TimeOnly(9, 0))
        };

        context.AddRange(
            tenant,
            otherTenant,
            psychologistRole,
            patientRole,
            specialty,
            psychologistAUser,
            psychologistBUser,
            otherTenantPsychologistUser,
            psychologistA,
            psychologistB,
            otherTenantPsychologist,
            adaLovelaceUser,
            adaLovelace,
            adaLovelaceRecord,
            adaByronUser,
            adaByron,
            adaByronRecord,
            lostRelationshipUser,
            lostRelationshipPatient,
            lostRelationshipRecord,
            noRelationshipUser,
            noRelationshipPatient,
            noRelationshipRecord,
            otherTenantPatientUser,
            otherTenantPatient,
            otherTenantRecord);
        context.Appointments.AddRange(appointments);
        await context.SaveChangesAsync();

        return new TestScenario(
            databaseName,
            tenantId,
            psychologistAUserId,
            adaLovelaceEmail,
            adaLovelaceRecordId,
            lostRelationshipRecordId);
    }

    private static ApplicationDbContext CreateContext(string databaseName)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(
            options,
            new TestCurrentUser(
                Guid.Empty,
                null,
                RoleNames.SuperAdmin));
    }

    private static TimeProvider CreateTimeProvider() =>
        new FixedTimeProvider(
            new DateTimeOffset(2026, 12, 4, 14, 0, 0, TimeSpan.Zero));

    private static Tenant CreateTenant(Guid tenantId) =>
        new()
        {
            TenantId = tenantId,
            Name = "Tenant",
            Active = true
        };

    private static Role CreateRole(string name) =>
        new()
        {
            RoleId = Guid.NewGuid(),
            Name = name
        };

    private static User CreateUser(
        Guid userId,
        Guid tenantId,
        Role role,
        string firstName,
        string lastName,
        string? email = null) =>
        new()
        {
            UserId = userId,
            TenantId = tenantId,
            RoleId = role.RoleId,
            Role = role,
            Email = email ?? $"{userId}@example.com",
            PasswordHash = "hash",
            FirstName = firstName,
            LastName = lastName,
            Active = true
        };

    private static Psychologist CreatePsychologist(
        Guid tenantId,
        User user,
        Tenant tenant,
        Specialty specialty) =>
        new()
        {
            PsychologistId = Guid.NewGuid(),
            UserId = user.UserId,
            TenantId = tenantId,
            SpecialtyId = specialty.SpecialtyId,
            LicenseNumber = Guid.NewGuid().ToString(),
            User = user,
            Tenant = tenant,
            Specialty = specialty
        };

    private static Patient CreatePatient(
        Guid tenantId,
        User user,
        Tenant tenant) =>
        new()
        {
            PatientId = Guid.NewGuid(),
            UserId = user.UserId,
            TenantId = tenantId,
            BirthDate = new DateOnly(1990, 1, 1),
            User = user,
            Tenant = tenant
        };

    private static PatientRecord CreateRecord(
        Guid recordId,
        Guid tenantId,
        Patient patient)
    {
        var record = new PatientRecord
        {
            RecordId = recordId,
            PatientId = patient.PatientId,
            TenantId = tenantId,
            Patient = patient
        };
        record.UpdateRiskScore(0);
        return record;
    }

    private static Appointment CreateAppointment(
        Psychologist psychologist,
        Patient patient,
        Guid tenantId,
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
        appointment.Confirm();
        appointment.Psychologist = psychologist;
        appointment.Patient = patient;
        return appointment;
    }

    private sealed record TestScenario(
        string DatabaseName,
        Guid TenantId,
        Guid PsychologistAUserId,
        string AdaLovelaceEmail,
        Guid AdaLovelaceRecordId,
        Guid LostRelationshipRecordId);

    private sealed class TestCurrentUser(
        Guid userId,
        Guid? tenantId,
        string roleName) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = userId;
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName { get; } = roleName;
    }

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
    }
}
