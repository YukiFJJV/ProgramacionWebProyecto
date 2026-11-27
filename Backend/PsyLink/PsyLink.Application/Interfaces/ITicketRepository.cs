using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Interfaces;

public interface ITicketRepository
{
    Task<Ticket?> GetByIdIgnoringQueryFiltersAsync(
        Guid ticketId,
        CancellationToken cancellationToken = default);

    Task AddAsync(Ticket ticket, CancellationToken cancellationToken = default);
}
