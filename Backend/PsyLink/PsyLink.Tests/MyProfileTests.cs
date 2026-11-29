using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Features.Users.Services.Handlers.GetMyProfile;
using PsyLink.Application.Features.Users.Services.Handlers.UpdateMyProfile;
using PsyLink.Application.Features.Users.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using PsyLink.Infrastructure.Repositories.Identity;
using Xunit;

namespace PsyLink.Tests;

public sealed class MyProfileTests
{
    [Fact]
    public async Task UserCanUpdateOwnNameAndEmailWithoutChangingAnotherAccount()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var otherUserId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();
        var currentUser = new TestCurrentUser(userId, tenantId, RoleNames.User);

        await SeedUsersAsync(
            databaseName,
            tenantId,
            RoleNames.User,
            (userId, "user@example.com", null),
            (otherUserId, "other@example.com", null));

        await using var context = CreateContext(databaseName, currentUser);
        var handler = CreateHandler(context, currentUser);
        var response = await handler.Handle(
            new UpdateMyProfileCommand(
                "updated@example.com", true,
                " Updated ", true,
                " Person ", true,
                null, false),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.Equal("updated@example.com", response.Email);
        Assert.Equal("Updated", response.FirstName);
        Assert.Equal("Person", response.LastName);
        var otherUser = await context.Users.SingleAsync(user => user.UserId == otherUserId);
        Assert.Equal("other@example.com", otherUser.Email);
        Assert.Equal("First", otherUser.FirstName);
    }

    [Fact]
    public async Task PatientCanUpdateOwnBirthDate()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();
        var currentUser = new TestCurrentUser(userId, tenantId, RoleNames.Patient);
        var originalBirthDate = new DateOnly(1990, 4, 12);
        var updatedBirthDate = new DateOnly(1992, 8, 24);

        await SeedUsersAsync(
            databaseName,
            tenantId,
            RoleNames.Patient,
            (userId, "patient@example.com", null));
        await using (var seedContext = CreateContext(databaseName, currentUser))
        {
            seedContext.Patients.Add(new Patient
            {
                PatientId = Guid.NewGuid(),
                UserId = userId,
                TenantId = tenantId,
                BirthDate = originalBirthDate
            });
            await seedContext.SaveChangesAsync();
        }

        await using var context = CreateContext(databaseName, currentUser);
        var getHandler = new GetMyProfileHandler(
            new UserRepository(context),
            new PatientRepository(context),
            currentUser);
        var profile = await getHandler.Handle(
            new GetMyProfileQuery(),
            CancellationToken.None);
        Assert.Equal(originalBirthDate, profile.BirthDate);

        var handler = CreateHandler(context, currentUser);
        var response = await handler.Handle(
            new UpdateMyProfileCommand(
                null, false,
                null, false,
                null, false,
                updatedBirthDate, true),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.Equal(updatedBirthDate, response.BirthDate);
        var patient = await context.Patients.SingleAsync();
        Assert.Equal(updatedBirthDate, patient.BirthDate);
    }

    [Fact]
    public async Task UserCannotSetPatientBirthDate()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();
        var currentUser = new TestCurrentUser(userId, tenantId, RoleNames.User);
        await SeedUsersAsync(
            databaseName,
            tenantId,
            RoleNames.User,
            (userId, "user@example.com", null));

        await using var context = CreateContext(databaseName, currentUser);
        var handler = CreateHandler(context, currentUser);

        await Assert.ThrowsAsync<BusinessRuleException>(() => handler.Handle(
            new UpdateMyProfileCommand(
                null, false,
                "Changed", true,
                null, false,
                new DateOnly(1990, 4, 12), true),
            CancellationToken.None));

        var user = await context.Users.SingleAsync();
        Assert.Equal("First", user.FirstName);
        Assert.Empty(await context.Patients.ToListAsync());
    }

    [Fact]
    public async Task PatientCannotChangeBirthDateBeforeRegisteringPatientProfile()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();
        var currentUser = new TestCurrentUser(userId, tenantId, RoleNames.Patient);
        await SeedUsersAsync(
            databaseName,
            tenantId,
            RoleNames.Patient,
            (userId, "patient@example.com", null));

        await using var context = CreateContext(databaseName, currentUser);
        var handler = CreateHandler(context, currentUser);

        await Assert.ThrowsAsync<NotFoundException>(() => handler.Handle(
            new UpdateMyProfileCommand(
                null, false,
                "Changed", true,
                null, false,
                new DateOnly(1990, 4, 12), true),
            CancellationToken.None));

        var user = await context.Users.SingleAsync();
        Assert.Equal("First", user.FirstName);
        Assert.Empty(await context.Patients.ToListAsync());
    }

    [Fact]
    public async Task DuplicateEmailFromAnotherTenantIsRejected()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var otherUserId = Guid.NewGuid();
        var databaseName = Guid.NewGuid().ToString();
        var currentUser = new TestCurrentUser(userId, tenantId, RoleNames.User);
        await SeedUsersAsync(
            databaseName,
            tenantId,
            RoleNames.User,
            (userId, "user@example.com", null),
            (otherUserId, "other@example.com", Guid.NewGuid()));

        await using var context = CreateContext(databaseName, currentUser);
        var handler = CreateHandler(context, currentUser);

        await Assert.ThrowsAsync<ConflictException>(() => handler.Handle(
            new UpdateMyProfileCommand(
                "other@example.com", true,
                null, false,
                null, false,
                null, false),
            CancellationToken.None));

        var user = await context.Users.SingleAsync(entity => entity.UserId == userId);
        Assert.Equal("user@example.com", user.Email);
    }

    private static async Task SeedUsersAsync(
        string databaseName,
        Guid tenantId,
        string roleName,
        params (Guid UserId, string Email, Guid? TenantId)[] users)
    {
        var currentUser = new TestCurrentUser(Guid.Empty, tenantId, roleName);
        await using var context = CreateContext(databaseName, currentUser);
        var role = new Role
        {
            RoleId = Guid.NewGuid(),
            Name = roleName
        };
        context.Roles.Add(role);
        foreach (var (userId, email, userTenantId) in users)
        {
            context.Users.Add(new User
            {
                UserId = userId,
                TenantId = userTenantId ?? tenantId,
                RoleId = role.RoleId,
                Role = role,
                Email = email,
                FirstName = "First",
                LastName = "Last",
                PasswordHash = "hash",
                Active = true
            });
        }

        await context.SaveChangesAsync();
    }

    private static ApplicationDbContext CreateContext(
        string databaseName,
        TestCurrentUser currentUser)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(options, currentUser);
    }

    private static UpdateMyProfileHandler CreateHandler(
        ApplicationDbContext context,
        TestCurrentUser currentUser) =>
        new(
            new UserRepository(context),
            new PatientRepository(context),
            currentUser);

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
}
