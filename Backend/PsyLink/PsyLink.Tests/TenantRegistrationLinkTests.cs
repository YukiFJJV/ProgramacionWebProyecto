using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Tenants.Services;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Features.Users.Validators;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class TenantRegistrationLinkTests
{
    [Fact]
    public void RegistrationLinkStatus_RequiresActiveTenantAndCurrentValidityPeriod()
    {
        var validFrom = new DateTimeOffset(2026, 11, 27, 12, 0, 0, TimeSpan.Zero);
        var validTo = validFrom.AddDays(30);
        var tenant = new Tenant
        {
            TenantId = Guid.NewGuid(),
            Name = "Example",
            Active = true,
            LinkToken = "psylink.exampleabcdefghij.com",
            LinkTokenValidFrom = validFrom,
            LinkTokenValidTo = validTo
        };

        Assert.Equal(
            TenantRegistrationLinkStatus.NotYetValid,
            tenant.GetRegistrationLinkStatus(validFrom.AddTicks(-1)));
        Assert.Equal(
            TenantRegistrationLinkStatus.Valid,
            tenant.GetRegistrationLinkStatus(validFrom));
        Assert.Equal(
            TenantRegistrationLinkStatus.Valid,
            tenant.GetRegistrationLinkStatus(validTo));
        Assert.Equal(
            TenantRegistrationLinkStatus.Expired,
            tenant.GetRegistrationLinkStatus(validTo.AddTicks(1)));

        tenant.Active = false;
        Assert.Equal(
            TenantRegistrationLinkStatus.InactiveTenant,
            tenant.GetRegistrationLinkStatus(validFrom));
    }

    [Fact]
    public void RegistrationLinkStatus_RejectsMissingOrInvalidValidityPeriod()
    {
        var now = DateTimeOffset.UtcNow;
        var tenant = new Tenant
        {
            TenantId = Guid.NewGuid(),
            Name = "Example",
            Active = true,
            LinkToken = "psylink.exampleabcdefghij.com"
        };

        Assert.Equal(
            TenantRegistrationLinkStatus.MissingValidityPeriod,
            tenant.GetRegistrationLinkStatus(now));

        tenant.LinkTokenValidFrom = now;
        tenant.LinkTokenValidTo = now;

        Assert.Equal(
            TenantRegistrationLinkStatus.InvalidValidityPeriod,
            tenant.GetRegistrationLinkStatus(now));
    }

    [Fact]
    public void GeneratedLinkToken_UsesExpectedPublicDomainFormat()
    {
        var token = TenantRegistrationLinkToken.Generate("Example Company");

        Assert.Matches(TenantRegistrationLinkToken.Pattern, token);
        Assert.StartsWith("psylink.example-company", token);
        Assert.EndsWith(".com", token);
    }

    [Fact]
    public async Task PublicUserRegistration_RequiresAWellFormedLinkToken()
    {
        var validator = new CreateUserValidator(
            new TestUserRepository(),
            new TestCurrentUser(null));
        var user = new UserCreateRequestDto
        {
            Email = "person@example.com",
            Password = "Password1",
            FirstName = "Test",
            LastName = "User"
        };

        var missingToken = await validator.ValidateAsync(new CreateUserCommand(user));
        Assert.Contains(missingToken.Errors, error => error.PropertyName == "User.LinkToken");

        var malformedToken = await validator.ValidateAsync(
            new CreateUserCommand(user with { LinkToken = "invalid-token" }));
        Assert.Contains(malformedToken.Errors, error => error.PropertyName == "User.LinkToken");
    }

    [Fact]
    public async Task CompanyAdminUserCreation_DoesNotRequireARegistrationLink()
    {
        var validator = new CreateUserValidator(
            new TestUserRepository(),
            new TestCurrentUser(Guid.NewGuid()));
        var command = new CreateUserCommand(new UserCreateRequestDto
        {
            Email = "person@example.com",
            Password = "Password1",
            FirstName = "Test",
            LastName = "User"
        });

        var result = await validator.ValidateAsync(command);

        Assert.DoesNotContain(result.Errors, error => error.PropertyName == "User.LinkToken");
    }

    [Fact]
    public async Task GetByLinkTokenAsync_IgnoresCurrentTenantQueryFilter()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantA = Guid.NewGuid();
        var tenantB = Guid.NewGuid();
        const string linkToken = "psylink.exampleabcdefghij.com";

        await using (var seedContext = CreateContext(databaseName, null))
        {
            seedContext.Tenants.Add(new Tenant
            {
                TenantId = tenantB,
                Name = "Example",
                Active = true,
                LinkToken = linkToken
            });
            await seedContext.SaveChangesAsync();
        }

        await using var tenantContext = CreateContext(databaseName, tenantA);
        var repository = new TenantRepository(tenantContext);

        var tenant = await repository.GetByLinkTokenAsync(linkToken);

        Assert.NotNull(tenant);
        Assert.Equal(tenantB, tenant.TenantId);
    }

    private static ApplicationDbContext CreateContext(string databaseName, Guid? tenantId)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;

        return new ApplicationDbContext(options, new TestCurrentUser(tenantId));
    }

    private sealed class TestCurrentUser(Guid? tenantId) : ICurrentUserService
    {
        public bool IsAuthenticated => tenantId.HasValue;
        public Guid UserId => Guid.NewGuid();
        public Guid? TenantId => tenantId;
        public string? RoleName => tenantId.HasValue ? RoleNames.Admin : null;
    }

    private sealed class TestUserRepository : IUserRepository
    {
        public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdForTenantAsync(
            Guid userId,
            Guid tenantId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdForTenantForUpdateAsync(
            Guid userId,
            Guid tenantId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<(IReadOnlyList<User> Items, int TotalCount)> SearchByTenantAsync(
            Guid tenantId,
            string? search,
            Guid? roleId,
            int page,
            int pageSize,
            string sortBy,
            string sortDirection,
            CancellationToken cancellationToken = default)
            => Task.FromResult<(IReadOnlyList<User> Items, int TotalCount)>(([], 0));

        public Task<Role?> GetRoleByIdAsync(Guid roleId, CancellationToken cancellationToken = default)
            => Task.FromResult<Role?>(null);

        public Task<Role?> GetRoleByNameAsync(string roleName, CancellationToken cancellationToken = default)
            => Task.FromResult<Role?>(null);

        public Task<IReadOnlyList<Role>> GetAssignableRolesAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Role>>([]);

        public Task<bool> ExistsByEmailAsync(string email, CancellationToken cancellationToken = default)
            => Task.FromResult(false);

        public Task<bool> ExistsByEmailAsync(
            string email,
            Guid excludingUserId,
            CancellationToken cancellationToken = default)
            => Task.FromResult(false);

        public Task<bool> ExistsByEmailInTenantAsync(
            string email,
            Guid tenantId,
            Guid excludingUserId,
            CancellationToken cancellationToken = default)
            => Task.FromResult(false);

        public Task AddAsync(User user, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task SaveChangesAsync(CancellationToken cancellationToken = default)
            => Task.CompletedTask;
    }
}
