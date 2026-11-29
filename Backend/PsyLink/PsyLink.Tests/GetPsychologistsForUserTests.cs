using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Psychologists.Services.Handlers.GetPsychologists;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using Xunit;

namespace PsyLink.Tests;

public sealed class GetPsychologistsForUserTests
{
    [Fact]
    public async Task UserCanBrowsePsychologistsWithinTheirTenant()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var psychologistId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        var specialtyId = Guid.NewGuid();

        await using (var seedContext = CreateContext(
            databaseName,
            new TestCurrentUser(RoleNames.SuperAdmin, null)))
        {
            seedContext.Tenants.Add(new Tenant
            {
                TenantId = tenantId,
                Name = "Company",
                Active = true
            });
            seedContext.Roles.Add(new Role
            {
                RoleId = roleId,
                Name = RoleNames.Psychologist
            });
            seedContext.Specialties.Add(new Specialty
            {
                SpecialtyId = specialtyId,
                SpecialtyName = "General"
            });
            seedContext.Users.Add(new User
            {
                UserId = userId,
                TenantId = tenantId,
                RoleId = roleId,
                Email = "psychologist@example.com",
                FirstName = "Test",
                LastName = "Psychologist",
                PasswordHash = "hash",
                Active = true
            });
            seedContext.Psychologists.Add(new Psychologist
            {
                PsychologistId = psychologistId,
                UserId = userId,
                TenantId = tenantId,
                SpecialtyId = specialtyId,
                LicenseNumber = "123456"
            });
            await seedContext.SaveChangesAsync();
        }

        var currentUser = new TestCurrentUser(RoleNames.User, tenantId);
        await using var userContext = CreateContext(databaseName, currentUser);
        var handler = new GetPsychologistsHandler(
            new PsychologistRepository(userContext),
            currentUser);

        var result = await handler.Handle(
            new GetPsychologistsQuery(SpecialtyId: specialtyId),
            CancellationToken.None);

        var psychologist = Assert.Single(result.Items);
        Assert.Equal(psychologistId, psychologist.PsychologistId);
        Assert.Equal("General", psychologist.Specialty?.SpecialtyName);
    }

    private static ApplicationDbContext CreateContext(
        string databaseName,
        ICurrentUserService currentUser)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(options, currentUser);
    }

    private sealed class TestCurrentUser(
        string roleName,
        Guid? tenantId) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = Guid.NewGuid();
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName { get; } = roleName;
    }
}
