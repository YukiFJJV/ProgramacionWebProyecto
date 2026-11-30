using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Psychologists.Services.Handlers.GetCurrentPsychologistProfile;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Features.Schedules.DTOs;
using PsyLink.Application.Features.Schedules.Services.Commands;
using PsyLink.Application.Features.Schedules.Services.Handlers.CreateWorkSchedule;
using PsyLink.Application.Features.Schedules.Services.Handlers.GetWorkSchedules;
using PsyLink.Application.Features.Schedules.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using Xunit;
using ScheduleWeekDay = PsyLink.Application.Features.Schedules.DTOs.WeekDay;

namespace PsyLink.Tests;

public sealed class PsychologistIdentityScheduleAuthorizationTests
{
    [Fact]
    public async Task CurrentProfile_ResolvesPsychologistFromAuthenticatedUserAndTenant()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var (userId, psychologistId, _) =
            await SeedPsychologistsAsync(databaseName, tenantId);

        await using var context = CreateContext(databaseName, tenantId);
        var handler = new GetCurrentPsychologistProfileHandler(
            new PsychologistRepository(context),
            new WorkScheduleRepository(context),
            new TestCurrentUser(userId, tenantId, RoleNames.Psychologist));

        var result = await handler.Handle(
            new GetCurrentPsychologistProfileQuery(),
            CancellationToken.None);

        Assert.Equal(psychologistId, result.PsychologistId);
        Assert.Equal(userId, result.User.UserId);
        Assert.Equal(tenantId, result.User.TenantId);
    }

    [Fact]
    public async Task CurrentProfile_WithoutAssociatedProfileReturnsNotFound()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();

        await using var context = CreateContext(Guid.NewGuid().ToString(), tenantId);
        var handler = new GetCurrentPsychologistProfileHandler(
            new PsychologistRepository(context),
            new WorkScheduleRepository(context),
            new TestCurrentUser(userId, tenantId, RoleNames.Psychologist));

        await Assert.ThrowsAsync<NotFoundException>(() => handler.Handle(
            new GetCurrentPsychologistProfileQuery(),
            CancellationToken.None));
    }

    [Fact]
    public async Task PsychologistCannotCreateOrReadAnotherPsychologistsSchedule()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var (userId, _, otherPsychologistId) =
            await SeedPsychologistsAsync(databaseName, tenantId);

        await using var context = CreateContext(databaseName, tenantId);
        var currentUser = new TestCurrentUser(userId, tenantId, RoleNames.Psychologist);
        var psychologistRepository = new PsychologistRepository(context);
        var workScheduleRepository = new WorkScheduleRepository(context);
        var createHandler = new CreateWorkScheduleHandler(
            psychologistRepository,
            workScheduleRepository,
            currentUser);
        var getHandler = new GetWorkSchedulesHandler(
            psychologistRepository,
            workScheduleRepository,
            currentUser);

        await Assert.ThrowsAsync<ForbiddenException>(() => createHandler.Handle(
            new CreateWorkScheduleCommand(
                otherPsychologistId,
                new ScheduleRequestDto
                {
                    WeekDay = ScheduleWeekDay.Monday,
                    StartsAt = new TimeOnly(9, 0),
                    EndsAt = new TimeOnly(12, 0)
                }),
            CancellationToken.None));

        await Assert.ThrowsAsync<ForbiddenException>(() => getHandler.Handle(
            new GetWorkSchedulesQuery(otherPsychologistId),
            CancellationToken.None));
    }

    [Fact]
    public async Task UpdatingSchedulePersistsTheNewTime()
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var psychologistId = Guid.NewGuid();

        await using var context = CreateContext(databaseName, tenantId);
        var schedule = WorkSchedule.Create(
            psychologistId,
            tenantId,
            PsyLink.Domain.Clinical.WeekDay.Monday,
            new TimeOnly(9, 0),
            new TimeOnly(10, 0));
        context.WorkSchedules.Add(schedule);
        await context.SaveChangesAsync();

        var repository = new WorkScheduleRepository(context);
        schedule.Update(
            PsyLink.Domain.Clinical.WeekDay.Monday,
            new TimeOnly(11, 0),
            new TimeOnly(12, 0));

        Assert.True(await repository.UpdateIfNoOverlapAsync(
            schedule,
            CancellationToken.None));

        context.ChangeTracker.Clear();
        var persisted = await context.WorkSchedules
            .SingleAsync(item => item.ScheduleId == schedule.ScheduleId);
        Assert.Equal(new TimeOnly(11, 0), persisted.StartsAt);
        Assert.Equal(new TimeOnly(12, 0), persisted.EndsAt);
    }

    private static async Task<(Guid UserId, Guid PsychologistId, Guid OtherPsychologistId)>
        SeedPsychologistsAsync(string databaseName, Guid tenantId)
    {
        var firstUserId = Guid.NewGuid();
        var secondUserId = Guid.NewGuid();
        var firstPsychologistId = Guid.NewGuid();
        var secondPsychologistId = Guid.NewGuid();
        var roleId = Guid.NewGuid();
        var specialtyId = Guid.NewGuid();

        await using var context = CreateContext(databaseName, tenantId);
        var tenant = new Tenant
        {
            TenantId = tenantId,
            Name = "Tenant",
            Active = true
        };
        var role = new Role
        {
            RoleId = roleId,
            Name = RoleNames.Psychologist
        };
        var specialty = new Specialty
        {
            SpecialtyId = specialtyId,
            SpecialtyName = "Clinical"
        };
        var firstUser = CreateUser(firstUserId, tenantId, role);
        var secondUser = CreateUser(secondUserId, tenantId, role);

        context.Psychologists.AddRange(
            new Psychologist
            {
                PsychologistId = firstPsychologistId,
                UserId = firstUserId,
                User = firstUser,
                TenantId = tenantId,
                Tenant = tenant,
                SpecialtyId = specialtyId,
                Specialty = specialty,
                LicenseNumber = "ABC123"
            },
            new Psychologist
            {
                PsychologistId = secondPsychologistId,
                UserId = secondUserId,
                User = secondUser,
                TenantId = tenantId,
                Tenant = tenant,
                SpecialtyId = specialtyId,
                Specialty = specialty,
                LicenseNumber = "XYZ789"
            });
        await context.SaveChangesAsync();

        return (firstUserId, firstPsychologistId, secondPsychologistId);
    }

    private static User CreateUser(Guid userId, Guid tenantId, Role role) =>
        new()
        {
            UserId = userId,
            TenantId = tenantId,
            RoleId = role.RoleId,
            Role = role,
            Email = $"{userId:N}@example.com",
            PasswordHash = "hash",
            FirstName = "Test",
            LastName = "Psychologist",
            Active = true
        };

    private static ApplicationDbContext CreateContext(
        string databaseName,
        Guid? tenantId)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .ConfigureWarnings(warnings =>
                warnings.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;
        return new ApplicationDbContext(
            options,
            new TestCurrentUser(Guid.NewGuid(), tenantId, RoleNames.Admin));
    }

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
