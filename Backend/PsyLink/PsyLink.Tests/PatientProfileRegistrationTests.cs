using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Diagnoses.Services.Commands;
using PsyLink.Application.Features.Patients.Services.Handlers.RegisterPatient;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using PsyLink.Infrastructure.Repositories.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class PatientProfileRegistrationTests
{
    [Fact]
    public async Task RegistrationCreatesProfileForAuthenticatedUserWithoutCreatingAnotherUser()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        var currentUser = new TestCurrentUser(userId, tenantId);
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;

        await using var context = new ApplicationDbContext(options, currentUser);
        context.Tenants.Add(new Tenant
        {
            TenantId = tenantId,
            Name = "Patient tenant",
            Active = true
        });
        var patientRole = new Role
        {
            RoleId = roleId,
            Name = RoleNames.Patient
        };
        context.Roles.Add(patientRole);
        context.Users.Add(new User
        {
            UserId = userId,
            TenantId = tenantId,
            RoleId = roleId,
            Role = patientRole,
            Email = "patient@example.com",
            PasswordHash = "existing-password-hash",
            FirstName = "Patient",
            LastName = "Example",
            Active = true
        });
        await context.SaveChangesAsync();

        var birthDate = new DateOnly(1995, 6, 15);
        const string description = "Paciente registrado";
        var handler = new RegisterPatientHandler(
            new UserRepository(context),
            new TenantRepository(context),
            new PatientRepository(context),
            currentUser);

        var response = await handler.Handle(
            new RegisterPatientCommand(birthDate, description),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.Equal(userId, response.User.UserId);
        Assert.Equal(tenantId, response.User.TenantId);
        Assert.Equal(birthDate, response.BirthDate);
        Assert.Equal(description, response.Description);
        Assert.Single(await context.Users.ToListAsync());
        var patient = await context.Patients.SingleAsync();
        Assert.Equal(userId, patient.UserId);
        Assert.Equal(birthDate, patient.BirthDate);
        Assert.Equal(description, patient.Description);
    }

    private sealed class TestCurrentUser(Guid userId, Guid tenantId) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = userId;
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName => RoleNames.Patient;
    }
}
