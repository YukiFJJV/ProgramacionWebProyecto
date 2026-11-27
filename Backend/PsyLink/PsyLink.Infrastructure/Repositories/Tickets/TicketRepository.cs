using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Tickets;
using PsyLink.Infrastructure.Persistence;

namespace PsyLink.Infrastructure.Repositories.Tickets;

public sealed class TicketRepository(ApplicationDbContext context) : ITicketRepository
{
    public Task<Ticket?> GetByIdIgnoringQueryFiltersAsync(
        Guid ticketId,
        CancellationToken cancellationToken = default)
    {
        return context.Tickets
            .IgnoreQueryFilters()
            .Include(ticket => ticket.User)
            .Include(ticket => ticket.Tenant)
            .FirstOrDefaultAsync(
                ticket => ticket.TicketId == ticketId,
                cancellationToken);
    }

    public async Task AddAsync(
        Ticket ticket,
        CancellationToken cancellationToken = default)
    {
        await context.Tickets.AddAsync(ticket, cancellationToken);
    }
}
