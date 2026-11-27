using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Patients.Services.Commands;
using PsyLink.Application.Features.Patients.Services.Handlers.AssignPatientToTenant;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using PsyLink.Infrastructure.Repositories.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class AssignPatientToTenantHandlerTests
{
    [Fact]
    public async Task SuperAdmin_AssignsPatientAndUserToTheTargetTenant()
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
            var role = new Role
            {
                RoleId = roleId,
                Name = RoleNames.Patient
            };
            var user = new User
            {
                UserId = userId,
                TenantId = sourceTenantId,
                RoleId = roleId,
                Role = role,
                Email = "patient@example.com",
                FirstName = "Pat",
                LastName = "Patient",
                PasswordHash = "hash"
            };
            var patient = new Patient
            {
                PatientId = patientId,
                UserId = userId,
                User = user,
                TenantId = sourceTenantId,
                Tenant = sourceTenant,
                BirthDate = new DateOnly(1990, 1, 1)
            };

            seedContext.Tenants.AddRange(sourceTenant, targetTenant);
            seedContext.Roles.Add(role);
            seedContext.Patients.Add(patient);
            await seedContext.SaveChangesAsync();
        }

        await using (var context = CreateContext(databaseName, null, RoleNames.SuperAdmin))
        {
            var handler = CreateHandler(context, new TestCurrentUser(null, RoleNames.SuperAdmin));
            var response = await handler.Handle(
                new AssignPatientToTenantCommand(patientId, targetTenantId),
                CancellationToken.None);

            await context.SaveChangesAsync();
            Assert.Equal(targetTenantId, response.User.TenantId);
        }

        await using var verifyContext = CreateContext(databaseName, null, RoleNames.SuperAdmin);
        var updatedPatient = await verifyContext.Patients
            .Include(patient => patient.User)
            .SingleAsync(patient => patient.PatientId == patientId);

        Assert.Equal(targetTenantId, updatedPatient.TenantId);
        Assert.Equal(targetTenantId, updatedPatient.User.TenantId);
    }

    [Fact]
    public async Task Admin_CannotAssignPatientToAnotherTenant()
    {
        await using var context = CreateContext(
            Guid.NewGuid().ToString(),
            Guid.NewGuid(),
            RoleNames.Admin);
        var handler = CreateHandler(
            context,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.Admin));

        await Assert.ThrowsAsync<ForbiddenException>(() => handler.Handle(
            new AssignPatientToTenantCommand(Guid.NewGuid(), Guid.NewGuid()),
            CancellationToken.None));
    }

    private static AssignPatientToTenantHandler CreateHandler(
        ApplicationDbContext context,
        ICurrentUserService currentUser) =>
        new(
            new PatientRepository(context),
            new TenantRepository(context),
            new UserRepository(context),
            currentUser);

    private static ApplicationDbContext CreateContext(
        string databaseName,
        Guid? tenantId,
        string roleName)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(options, new TestCurrentUser(tenantId, roleName));
    }

    private sealed class TestCurrentUser(Guid? tenantId, string roleName) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = Guid.NewGuid();
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName { get; } = roleName;
    }
}
