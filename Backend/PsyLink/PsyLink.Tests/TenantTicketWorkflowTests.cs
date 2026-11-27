using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Tenants.Services.Commands;
using PsyLink.Application.Features.Tenants.Services.Handlers.RegisterTenant;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Application.Features.Tickets.Services.Commands;
using PsyLink.Application.Features.Tickets.Services.Handlers.CreateTicket;
using PsyLink.Application.Features.Tickets.Services.Handlers.ReviewTicket;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Tickets;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Identity;
using PsyLink.Infrastructure.Repositories.Tickets;
using Xunit;

namespace PsyLink.Tests;

public sealed class TenantTicketWorkflowTests
{
    [Fact]
    public async Task UserRegistrationCreatesInactiveTenant()
    {
        var databaseName = Guid.NewGuid().ToString();
        await using var context = CreateContext(
            databaseName,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.User, null));
        var handler = new RegisterTenantHandler(
            new TenantRepository(context),
            new TestCurrentUser(Guid.NewGuid(), RoleNames.User, null));

        var tenant = await handler.Handle(
            new RegisterTenantCommand("Pending Tenant", null, null, null),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.False(tenant.Active);
        var savedTenant = await context.Tenants.SingleAsync(item => item.TenantId == tenant.TenantId);
        Assert.False(savedTenant.Active);
    }

    [Fact]
    public async Task UserCanCreateTicketForInactiveTenantWithoutAdminTenantQueryFilter()
    {
        var databaseName = Guid.NewGuid().ToString();
        var requesterId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        await SeedTicketAsync(databaseName, requesterId, tenantId);

        await using var context = CreateContext(
            databaseName,
            new TestCurrentUser(requesterId, RoleNames.User, null));
        var handler = new CreateTicketHandler(
            new TicketRepository(context),
            new TenantRepository(context),
            new TestCurrentUser(requesterId, RoleNames.User, null));

        var ticket = await handler.Handle(
            new CreateTicketCommand(new CreateTicketRequestDto
            {
                TenantId = tenantId,
                Details = "Solicitud de aprobación"
            }),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.Equal(requesterId, ticket.UserId);
        Assert.Equal(tenantId, ticket.TenantId);
        Assert.Equal(TicketStatus.EnRevision, ticket.Status);
        Assert.Null(ticket.ClosedAt);
    }

    [Fact]
    public async Task AdminApprovalActivatesTenantAndAssignsOwner()
    {
        var databaseName = Guid.NewGuid().ToString();
        var requesterId = Guid.NewGuid();
        var adminId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var adminTenantId = Guid.NewGuid();
        var ticketId = await SeedTicketAsync(
            databaseName,
            requesterId,
            tenantId,
            adminId,
            adminTenantId);

        await using var context = CreateContext(
            databaseName,
            new TestCurrentUser(adminId, RoleNames.Admin, adminTenantId));
        var handler = new ReviewTicketHandler(
            new TicketRepository(context),
            new TenantRepository(context),
            new UserRepository(context),
            new TestCurrentUser(adminId, RoleNames.Admin, adminTenantId));

        var result = await handler.Handle(
            new ReviewTicketCommand(ticketId, TicketStatus.Aprobado, "Aprobado"),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.Equal(adminId, result.AdminId);
        Assert.NotNull(result.ClosedAt);

        await using var verificationContext = CreateContext(
            databaseName,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.SuperAdmin, null));
        var tenant = await verificationContext.Tenants.SingleAsync(item => item.TenantId == tenantId);
        var requester = await verificationContext.Users.SingleAsync(user => user.UserId == requesterId);

        Assert.True(tenant.Active);
        Assert.Equal(tenantId, requester.TenantId);
        Assert.True(requester.IsOwner);
    }

    [Fact]
    public async Task DenyingInactiveTenantDetachesReferencesAndDeletesTenant()
    {
        var databaseName = Guid.NewGuid().ToString();
        var requesterId = Guid.NewGuid();
        var adminId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var adminTenantId = Guid.NewGuid();
        var ticketId = await SeedTicketAsync(
            databaseName,
            requesterId,
            tenantId,
            adminId,
            adminTenantId,
            requesterTenantId: tenantId);

        await using var context = CreateContext(
            databaseName,
            new TestCurrentUser(adminId, RoleNames.Admin, adminTenantId));
        var handler = new ReviewTicketHandler(
            new TicketRepository(context),
            new TenantRepository(context),
            new UserRepository(context),
            new TestCurrentUser(adminId, RoleNames.Admin, adminTenantId));

        var result = await handler.Handle(
            new ReviewTicketCommand(ticketId, TicketStatus.Denegado, "Solicitud denegada"),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.Null(result.TenantId);
        Assert.NotNull(result.ClosedAt);

        await using var verificationContext = CreateContext(
            databaseName,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.SuperAdmin, null));
        Assert.False(await verificationContext.Tenants.AnyAsync(item => item.TenantId == tenantId));
        Assert.Null((await verificationContext.Users.SingleAsync(user => user.UserId == requesterId)).TenantId);
        var ticket = await verificationContext.Tickets.SingleAsync(item => item.TicketId == ticketId);
        Assert.Null(ticket.TenantId);
        Assert.Equal(TicketStatus.Denegado, ticket.Status);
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

    private static async Task<Guid> SeedTicketAsync(
        string databaseName,
        Guid requesterId,
        Guid tenantId,
        Guid? adminId = null,
        Guid? adminTenantId = null,
        Guid? requesterTenantId = null)
    {
        await using var context = CreateContext(
            databaseName,
            new TestCurrentUser(Guid.NewGuid(), RoleNames.SuperAdmin, null));
        var userRole = new Role { RoleId = Guid.NewGuid(), Name = RoleNames.User };
        var adminRole = new Role { RoleId = Guid.NewGuid(), Name = RoleNames.Admin };
        var tenant = new Tenant
        {
            TenantId = tenantId,
            Name = "Pending Tenant",
            Active = false
        };
        var requester = new User
        {
            UserId = requesterId,
            TenantId = requesterTenantId,
            RoleId = userRole.RoleId,
            Role = userRole,
            Email = $"{requesterId:N}@example.com",
            PasswordHash = "hash",
            FirstName = "Ticket",
            LastName = "Requester"
        };
        context.Tenants.Add(tenant);
        context.Users.Add(requester);

        if (adminId.HasValue && adminTenantId.HasValue)
        {
            var adminTenant = new Tenant
            {
                TenantId = adminTenantId.Value,
                Name = "Admin Tenant",
                Active = true
            };
            context.Tenants.Add(adminTenant);
            context.Users.Add(new User
            {
                UserId = adminId.Value,
                TenantId = adminTenantId.Value,
                RoleId = adminRole.RoleId,
                Role = adminRole,
                Email = $"{adminId:N}@example.com",
                PasswordHash = "hash",
                FirstName = "Ticket",
                LastName = "Admin"
            });
        }

        var ticketId = Guid.NewGuid();
        context.Tickets.Add(new Ticket
        {
            TicketId = ticketId,
            UserId = requesterId,
            User = requester,
            TenantId = tenantId,
            Tenant = tenant,
            CreatedAt = DateTimeOffset.UtcNow,
            Status = TicketStatus.EnRevision,
            Details = "Solicitud inicial"
        });
        await context.SaveChangesAsync();
        return ticketId;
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
