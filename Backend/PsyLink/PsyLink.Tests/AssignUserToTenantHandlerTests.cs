using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Features.Users.Services.Handlers.AssignUserToTenant;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using PsyLink.Infrastructure.Repositories.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class AssignUserToTenantHandlerTests
{
    [Theory]
    [InlineData(RoleNames.User, false)]
    [InlineData(RoleNames.Patient, false)]
    [InlineData(RoleNames.Patient, true)]
    public async Task AdminCanAssignUserOrPatientWithoutRequiringPatientProfile(
        string roleName,
        bool createPatientProfile)
    {
        var databaseName = Guid.NewGuid().ToString();
        var sourceTenantId = Guid.NewGuid();
        var targetTenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var patientId = Guid.NewGuid();
        var roleId = Guid.NewGuid();

        await using (var seedContext = CreateContext(databaseName, null, RoleNames.SuperAdmin))
        {
            var sourceTenant = new Tenant
            {
                TenantId = sourceTenantId,
                Name = "Source tenant",
                Active = true
            };
            var targetTenant = new Tenant
            {
                TenantId = targetTenantId,
                Name = "Target tenant",
                Active = true
            };
            var role = new Role { RoleId = roleId, Name = roleName };
            var user = new User
            {
                UserId = userId,
                TenantId = sourceTenantId,
                RoleId = roleId,
                Role = role,
                Email = $"{userId:N}@example.com",
                FirstName = "Company",
                LastName = "Member",
                PasswordHash = "hash"
            };

            seedContext.Tenants.AddRange(sourceTenant, targetTenant);
            seedContext.Roles.Add(role);
            seedContext.Users.Add(user);
            if (createPatientProfile)
            {
                seedContext.Patients.Add(new Patient
                {
                    PatientId = patientId,
                    UserId = userId,
                    TenantId = sourceTenantId,
                    BirthDate = new DateOnly(1990, 1, 1)
                });
            }

            await seedContext.SaveChangesAsync();
        }

        await using (var context = CreateContext(databaseName, targetTenantId, RoleNames.Admin))
        {
            var handler = CreateHandler(
                context,
                new TestCurrentUser(Guid.NewGuid(), RoleNames.Admin, targetTenantId));

            var result = await handler.Handle(
                new AssignUserToTenantCommand(userId, targetTenantId),
                CancellationToken.None);

            Assert.Equal(targetTenantId, result.TenantId);
            Assert.Equal(roleName, result.Role.Name);
        }

        await using var verifyContext = CreateContext(databaseName, null, RoleNames.SuperAdmin);
        var assignedUser = await verifyContext.Users.SingleAsync(user => user.UserId == userId);
        Assert.Equal(targetTenantId, assignedUser.TenantId);

        var assignedPatient = await verifyContext.Patients
            .SingleOrDefaultAsync(patient => patient.PatientId == patientId);
        if (createPatientProfile)
        {
            Assert.NotNull(assignedPatient);
            Assert.Equal(targetTenantId, assignedPatient.TenantId);
        }
        else
        {
            Assert.Null(assignedPatient);
        }
    }

    [Fact]
    public async Task AdminCannotAssignUserToAnotherTenant()
    {
        await using var context = CreateContext(
            Guid.NewGuid().ToString(),
            Guid.NewGuid(),
            RoleNames.Admin);
        var handler = CreateHandler(
            context,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.Admin, Guid.NewGuid()));

        await Assert.ThrowsAsync<ForbiddenException>(() => handler.Handle(
            new AssignUserToTenantCommand(Guid.NewGuid(), Guid.NewGuid()),
            CancellationToken.None));
    }

    [Fact]
    public async Task AdminCanAssignPsychologistAndUpdateItsProfileTenant()
    {
        var databaseName = Guid.NewGuid().ToString();
        var sourceTenantId = Guid.NewGuid();
        var targetTenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        var psychologistId = Guid.NewGuid();
        var specialtyId = Guid.NewGuid();

        await using (var seedContext = CreateContext(databaseName, null, RoleNames.SuperAdmin))
        {
            var sourceTenant = new Tenant
            {
                TenantId = sourceTenantId,
                Name = "Source tenant",
                Active = true
            };
            var targetTenant = new Tenant
            {
                TenantId = targetTenantId,
                Name = "Target tenant",
                Active = true
            };
            var role = new Role { RoleId = roleId, Name = RoleNames.Psychologist };
            var user = new User
            {
                UserId = userId,
                TenantId = sourceTenantId,
                RoleId = roleId,
                Role = role,
                Email = $"{userId:N}@example.com",
                FirstName = "Clinical",
                LastName = "Professional",
                PasswordHash = "hash"
            };

            seedContext.Tenants.AddRange(sourceTenant, targetTenant);
            seedContext.Roles.Add(role);
            seedContext.Specialties.Add(new Specialty
            {
                SpecialtyId = specialtyId,
                SpecialtyName = "General"
            });
            seedContext.Users.Add(user);
            seedContext.Psychologists.Add(new Psychologist
            {
                PsychologistId = psychologistId,
                UserId = userId,
                TenantId = sourceTenantId,
                SpecialtyId = specialtyId,
                LicenseNumber = "123456"
            });
            await seedContext.SaveChangesAsync();
        }

        await using (var context = CreateContext(databaseName, targetTenantId, RoleNames.Admin))
        {
            var handler = CreateHandler(
                context,
                new TestCurrentUser(Guid.NewGuid(), RoleNames.Admin, targetTenantId));

            var result = await handler.Handle(
                new AssignUserToTenantCommand(userId, targetTenantId),
                CancellationToken.None);

            Assert.Equal(targetTenantId, result.TenantId);
        }

        await using var verifyContext = CreateContext(databaseName, null, RoleNames.SuperAdmin);
        var assignedPsychologist = await verifyContext.Psychologists
            .SingleAsync(psychologist => psychologist.PsychologistId == psychologistId);
        Assert.Equal(targetTenantId, assignedPsychologist.TenantId);
    }

    private static AssignUserToTenantHandler CreateHandler(
        ApplicationDbContext context,
        ICurrentUserService currentUser) =>
        new(
            new UserRepository(context),
            new PatientRepository(context),
            new PsychologistRepository(context),
            new TenantRepository(context),
            currentUser);

    private static ApplicationDbContext CreateContext(
        string databaseName,
        Guid? tenantId,
        string roleName)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(
            options,
            new TestCurrentUser(Guid.NewGuid(), roleName, tenantId));
    }

    private sealed class TestCurrentUser(
        Guid userId,
        string roleName,
        Guid? tenantId) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = userId;
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName { get; } = roleName;
    }
}
