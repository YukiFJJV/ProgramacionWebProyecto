using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Tenants.Services.Handlers.GetTenants;
using PsyLink.Application.Features.Tenants.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class GetTenantsHandlerTests
{
    [Fact]
    public async Task AdminSeesOnlyItsTenantWhileSuperAdminSeesAllTenants()
    {
        var databaseName = Guid.NewGuid().ToString();
        var adminTenantId = Guid.NewGuid();

        await using (var seedContext = CreateContext(
            databaseName,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.SuperAdmin, null)))
        {
            seedContext.Tenants.AddRange(
                new Tenant
                {
                    TenantId = adminTenantId,
                    Name = "Admin tenant",
                    Active = true
                },
                new Tenant
                {
                    TenantId = Guid.NewGuid(),
                    Name = "Other tenant",
                    Active = true
                });
            await seedContext.SaveChangesAsync();
        }

        await using (var adminContext = CreateContext(
            databaseName,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.Admin, adminTenantId)))
        {
            var handler = new GetTenantsHandler(
                new TenantRepository(adminContext),
                new TestCurrentUser(Guid.NewGuid(), RoleNames.Admin, adminTenantId));

            var result = await handler.Handle(
                new GetTenantsQuery(Active: true),
                CancellationToken.None);

            var tenant = Assert.Single(result.Items);
            Assert.Equal(adminTenantId, tenant.TenantId);
        }

        await using var superAdminContext = CreateContext(
            databaseName,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.SuperAdmin, null));
        var superAdminHandler = new GetTenantsHandler(
            new TenantRepository(superAdminContext),
            new TestCurrentUser(Guid.NewGuid(), RoleNames.SuperAdmin, null));

        var allTenants = await superAdminHandler.Handle(
            new GetTenantsQuery(Active: true),
            CancellationToken.None);

        Assert.Equal(2, allTenants.Items.Count);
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
