using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Tenants.Services;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Features.Users.Services.Handlers.CreateUser;
using PsyLink.Application.Features.Users.Validators;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Identity;
using PsyLink.Infrastructure.Security;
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
    public async Task UserCreationValidation_DoesNotRequireARegistrationLink()
    {
        var validator = new CreateUserValidator(new TestUserRepository());
        var command = new CreateUserCommand(new UserCreateRequestDto
        {
            Email = "person@example.com",
            Password = "Password1",
            FirstName = "Test",
            LastName = "User"
        });

        var result = await validator.ValidateAsync(command);

        Assert.True(result.IsValid, string.Join("; ", result.Errors.Select(error => error.ErrorMessage)));
    }

    [Fact]
    public async Task PublicUserRegistrationUsesConfiguredTenantWithoutRequestingLinkToken()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        await using var context = CreateContext(databaseName, null);
        context.Tenants.Add(new Tenant
        {
            TenantId = tenantId,
            Name = "Example",
            Active = true,
            LinkToken = "psylink.exampleabcdefghij.com",
            LinkTokenValidFrom = DateTimeOffset.UtcNow.AddMinutes(-1),
            LinkTokenValidTo = DateTimeOffset.UtcNow.AddDays(30)
        });
        context.Roles.Add(new Role
        {
            RoleId = patientRoleId,
            Name = RoleNames.Patient
        });
        await context.SaveChangesAsync();

        var handler = new CreateUserHandler(
            new UserRepository(context),
            new TenantRepository(context),
            new PasswordHasher(),
            new TestCurrentUser(null),
            new TestRoleSettings(patientRoleId),
            new TestPublicRegistrationSettings(tenantId));

        var result = await handler.Handle(
            new CreateUserCommand(new UserCreateRequestDto
            {
                Email = "person@example.com",
                Password = "Password1",
                FirstName = "Test",
                LastName = "User"
            }),
            CancellationToken.None);

        Assert.Equal(tenantId, result.TenantId);
        Assert.Equal(RoleNames.Patient, result.Role.Name);
    }

    [Fact]
    public async Task PublicUserRegistrationDefaultsToPsyLinkTenantWithoutRegistrationLink()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        await using var context = CreateContext(databaseName, null);
        context.Tenants.Add(new Tenant
        {
            TenantId = tenantId,
            Name = "PsyLink",
            Active = true
        });
        context.Roles.Add(new Role
        {
            RoleId = patientRoleId,
            Name = RoleNames.Patient
        });
        await context.SaveChangesAsync();

        var handler = new CreateUserHandler(
            new UserRepository(context),
            new TenantRepository(context),
            new PasswordHasher(),
            new TestCurrentUser(null),
            new TestRoleSettings(patientRoleId),
            new TestPublicRegistrationSettings(null));

        var result = await handler.Handle(
            new CreateUserCommand(new UserCreateRequestDto
            {
                Email = "person@example.com",
                Password = "Password1",
                FirstName = "Test",
                LastName = "User"
            }),
            CancellationToken.None);

        Assert.Equal(tenantId, result.TenantId);
        Assert.Equal(RoleNames.Patient, result.Role.Name);
    }

    [Theory]
    [InlineData(RoleNames.User)]
    [InlineData(RoleNames.Patient)]
    public async Task PublicRegistrationWithCompanyLinkAllowsUserAndPatientRoles(string roleName)
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        var requestedRoleId = roleName == RoleNames.Patient ? patientRoleId : Guid.NewGuid();
        const string linkToken = "psylink.exampleabcdefghij.com";

        await using var context = CreateContext(databaseName, null);
        context.Tenants.Add(new Tenant
        {
            TenantId = tenantId,
            Name = "Example",
            Active = true,
            LinkToken = linkToken,
            LinkTokenValidFrom = DateTimeOffset.UtcNow.AddMinutes(-1),
            LinkTokenValidTo = DateTimeOffset.UtcNow.AddDays(30)
        });
        context.Roles.Add(new Role { RoleId = patientRoleId, Name = RoleNames.Patient });
        if (requestedRoleId != patientRoleId)
        {
            context.Roles.Add(new Role { RoleId = requestedRoleId, Name = roleName });
        }
        await context.SaveChangesAsync();

        var handler = new CreateUserHandler(
            new UserRepository(context),
            new TenantRepository(context),
            new PasswordHasher(),
            new TestCurrentUser(null),
            new TestRoleSettings(patientRoleId),
            new TestPublicRegistrationSettings(null));

        var result = await handler.Handle(
            new CreateUserCommand(new UserCreateRequestDto
            {
                Email = $"{Guid.NewGuid():N}@example.com",
                Password = "Password1",
                FirstName = "Company",
                LastName = "Member",
                RoleId = requestedRoleId,
                LinkToken = linkToken
            }),
            CancellationToken.None);

        Assert.Equal(tenantId, result.TenantId);
        Assert.Equal(roleName, result.Role.Name);
    }

    [Fact]
    public async Task PublicRegistrationWithCompanyLinkRejectsOtherRoles()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var patientRoleId = Guid.NewGuid();
        var adminRoleId = Guid.NewGuid();
        const string linkToken = "psylink.exampleabcdefghij.com";

        await using var context = CreateContext(databaseName, null);
        context.Tenants.Add(new Tenant
        {
            TenantId = tenantId,
            Name = "Example",
            Active = true,
            LinkToken = linkToken,
            LinkTokenValidFrom = DateTimeOffset.UtcNow.AddMinutes(-1),
            LinkTokenValidTo = DateTimeOffset.UtcNow.AddDays(30)
        });
        context.Roles.AddRange(
            new Role { RoleId = patientRoleId, Name = RoleNames.Patient },
            new Role { RoleId = adminRoleId, Name = RoleNames.Admin });
        await context.SaveChangesAsync();

        var handler = new CreateUserHandler(
            new UserRepository(context),
            new TenantRepository(context),
            new PasswordHasher(),
            new TestCurrentUser(null),
            new TestRoleSettings(patientRoleId),
            new TestPublicRegistrationSettings(null));

        await Assert.ThrowsAsync<PsyLink.Application.Common.Exceptions.BusinessRuleException>(
            () => handler.Handle(
                new CreateUserCommand(new UserCreateRequestDto
                {
                    Email = "admin@example.com",
                    Password = "Password1",
                    FirstName = "Company",
                    LastName = "Admin",
                    RoleId = adminRoleId,
                    LinkToken = linkToken
                }),
                CancellationToken.None));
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

    private sealed class TestRoleSettings(Guid patientRoleId) : IRoleSettings
    {
        public Guid PatientRoleId { get; } = patientRoleId;
    }

    private sealed class TestPublicRegistrationSettings(Guid? defaultTenantId)
        : IPublicRegistrationSettings
    {
        public Guid? DefaultTenantId { get; } = defaultTenantId;
    }

    private sealed class TestUserRepository : IUserRepository
    {
        public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdForTenantAssignmentAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdForTenantAsync(
            Guid userId,
            Guid? tenantId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdForTenantForUpdateAsync(
            Guid userId,
            Guid? tenantId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdForSelfServiceAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<User?> GetByIdForSelfServiceForUpdateAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<User?>(null);

        public Task<IReadOnlyList<User>> GetByTenantIdIgnoringQueryFiltersAsync(
            Guid tenantId,
            CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<User>>([]);

        public Task<(IReadOnlyList<User> Items, int TotalCount)> SearchByTenantAsync(
            Guid? tenantId,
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

        public Task<bool> ExistsByEmailForSelfServiceAsync(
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
