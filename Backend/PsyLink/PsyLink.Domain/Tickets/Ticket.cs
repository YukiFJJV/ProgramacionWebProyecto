namespace PsyLink.Domain.Tickets;

public sealed class Ticket
{
    public Guid TicketId { get; set; }
    public Guid UserId { get; set; }
    public Guid? TenantId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? ClosedAt { get; set; }
    public TicketStatus Status { get; set; } = TicketStatus.EnRevision;
    public Guid? AdminId { get; set; }
    public string Details { get; set; } = string.Empty;

    public Identity.User User { get; set; } = null!;
    public Identity.Tenant? Tenant { get; set; }
    public Identity.User? Admin { get; set; }
}
