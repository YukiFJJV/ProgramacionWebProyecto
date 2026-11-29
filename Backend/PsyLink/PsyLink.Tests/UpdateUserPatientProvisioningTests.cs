using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Features.Users.Services.Handlers.UpdateUser;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using PsyLink.Infrastructure.Repositories.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class UpdateUserPatientProvisioningTests
{
    [Fact]
    public async Task AssigningPatientRole_CreatesPatientProfileWithBirthDate()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();

        await SeedUserAsync(databaseName, tenantId, userId, patientRoleId);

        await using var context = CreateContext(databaseName, tenantId);
        var handler = CreateHandler(context, tenantId);
        var birthDate = new DateOnly(1990, 4, 12);

        await handler.Handle(
            CreateCommand(userId, patientRoleId, birthDate),
            CancellationToken.None);
        await context.SaveChangesAsync();

        var patient = await context.Patients.SingleAsync();
        Assert.Equal(userId, patient.UserId);
        Assert.Equal(tenantId, patient.TenantId);
        Assert.Equal(birthDate, patient.BirthDate);
    }

    [Fact]
    public async Task AssigningPatientRoleWithoutBirthDate_DoesNotUpdateRoleOrCreateProfile()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();

        await SeedUserAsync(databaseName, tenantId, userId, patientRoleId);

        await using var context = CreateContext(databaseName, tenantId);
        var handler = CreateHandler(context, tenantId);

        await Assert.ThrowsAsync<BusinessRuleException>(() => handler.Handle(
            CreateCommand(userId, patientRoleId, null),
            CancellationToken.None));

        var user = await context.Users.SingleAsync();
        Assert.NotEqual(patientRoleId, user.RoleId);
        Assert.Empty(await context.Patients.ToListAsync());
    }

    [Fact]
    public async Task AssigningPatientRoleWithFutureBirthDate_IsRejected()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();

        await SeedUserAsync(databaseName, tenantId, userId, patientRoleId);

        await using var context = CreateContext(databaseName, tenantId);
        var handler = CreateHandler(context, tenantId);

        await Assert.ThrowsAsync<BusinessRuleException>(() => handler.Handle(
            CreateCommand(userId, patientRoleId, DateOnly.FromDateTime(DateTime.UtcNow).AddDays(1)),
            CancellationToken.None));

        Assert.Empty(await context.Patients.ToListAsync());
        var user = await context.Users.SingleAsync();
        Assert.NotEqual(patientRoleId, user.RoleId);
    }

    [Fact]
    public async Task AssigningPatientRole_WhenProfileAlreadyExists_DoesNotCreateDuplicate()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();
        var birthDate = new DateOnly(1990, 4, 12);

        await SeedUserAsync(databaseName, tenantId, userId, patientRoleId);
        await using (var seedContext = CreateContext(databaseName, tenantId))
        {
            seedContext.Patients.Add(new Patient
            {
                PatientId = Guid.NewGuid(),
                UserId = userId,
                TenantId = tenantId,
                BirthDate = birthDate
            });
            await seedContext.SaveChangesAsync();
        }

        await using var context = CreateContext(databaseName, tenantId);
        var handler = CreateHandler(context, tenantId);
        await handler.Handle(
            CreateCommand(userId, patientRoleId, null),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.Single(await context.Patients.ToListAsync());
    }

    [Fact]
    public async Task AssigningPsychologistRole_CreatesProfileWithSpecialtyAndLicense()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var psychologistRoleId = Guid.NewGuid();
        var specialtyId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();

        await SeedUserAsync(
            databaseName,
            tenantId,
            userId,
            Guid.NewGuid(),
            psychologistRoleId);
        await using (var seedContext = CreateContext(databaseName, tenantId))
        {
            seedContext.Tenants.Add(new Tenant
            {
                TenantId = tenantId,
                Name = "Company",
                Active = true
            });
            seedContext.Specialties.Add(new Specialty
            {
                SpecialtyId = specialtyId,
                SpecialtyName = "General"
            });
            await seedContext.SaveChangesAsync();
        }

        await using var context = CreateContext(databaseName, tenantId);
        var handler = CreateHandler(context, tenantId);
        var result = await handler.Handle(
            CreateCommand(
                userId,
                psychologistRoleId,
                null,
                specialtyId,
                "ABC123"),
            CancellationToken.None);
        await context.SaveChangesAsync();

        var psychologist = await context.Psychologists.SingleAsync();
        Assert.Equal(RoleNames.Psychologist, result.Role.Name);
        Assert.Equal(userId, psychologist.UserId);
        Assert.Equal(tenantId, psychologist.TenantId);
        Assert.Equal(specialtyId, psychologist.SpecialtyId);
        Assert.Equal("ABC123", psychologist.LicenseNumber);
    }

    [Fact]
    public async Task AssigningPsychologistRoleWithoutProfileDataIsRejected()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var psychologistRoleId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();

        await SeedUserAsync(
            databaseName,
            tenantId,
            userId,
            Guid.NewGuid(),
            psychologistRoleId);

        await using var context = CreateContext(databaseName, tenantId);
        var handler = CreateHandler(context, tenantId);

        await Assert.ThrowsAsync<BusinessRuleException>(() => handler.Handle(
            CreateCommand(userId, psychologistRoleId, null),
            CancellationToken.None));

        Assert.Empty(await context.Psychologists.ToListAsync());
        var user = await context.Users.SingleAsync();
        Assert.NotEqual(psychologistRoleId, user.RoleId);
    }

    private static async Task SeedUserAsync(
        string databaseName,
        Guid tenantId,
        Guid userId,
        Guid patientRoleId,
        Guid? psychologistRoleId = null)
    {
        await using var context = CreateContext(databaseName, tenantId);
        var existingRole = new Role
        {
            RoleId = Guid.NewGuid(),
            Name = RoleNames.Admin
        };
        var patientRole = new Role
        {
            RoleId = patientRoleId,
            Name = RoleNames.Patient
        };
        context.Roles.AddRange(existingRole, patientRole);
        if (psychologistRoleId.HasValue)
        {
            context.Roles.Add(new Role
            {
                RoleId = psychologistRoleId.Value,
                Name = RoleNames.Psychologist
            });
        }
        context.Users.Add(new User
        {
            UserId = userId,
            TenantId = tenantId,
            RoleId = existingRole.RoleId,
            Role = existingRole,
            Email = "user@example.com",
            FirstName = "Test",
            LastName = "User",
            PasswordHash = "hash",
            Active = true
        });
        await context.SaveChangesAsync();
    }

    private static UpdateUserHandler CreateHandler(
        ApplicationDbContext context,
        Guid tenantId) =>
        new(
            new UserRepository(context),
            new PatientRepository(context),
            new PsychologistRepository(context),
            new SpecialtyRepository(context),
            new TenantRepository(context),
            new TestCurrentUser(tenantId));

    private static ApplicationDbContext CreateContext(string databaseName, Guid tenantId)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(options, new TestCurrentUser(tenantId));
    }

    private static UpdateUserCommand CreateCommand(
        Guid userId,
        Guid patientRoleId,
        DateOnly? birthDate,
        Guid? specialtyId = null,
        string? licenseNumber = null) =>
        new(
            userId,
            null, false,
            null, false,
            null, false,
            null, false,
            patientRoleId, true,
            birthDate, birthDate.HasValue,
            null, false,
            specialtyId,
            licenseNumber);

    private sealed class TestCurrentUser(Guid tenantId) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = Guid.NewGuid();
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName { get; } = RoleNames.Admin;
    }
}
