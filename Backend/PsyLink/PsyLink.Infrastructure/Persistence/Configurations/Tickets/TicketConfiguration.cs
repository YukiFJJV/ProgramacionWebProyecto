using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PsyLink.Domain.Tickets;

namespace PsyLink.Infrastructure.Persistence.Configurations.Tickets;

public sealed class TicketConfiguration : IEntityTypeConfiguration<Ticket>
{
    public void Configure(EntityTypeBuilder<Ticket> builder)
    {
        builder.ToTable("tickets");

        builder.HasKey(ticket => ticket.TicketId);

        builder.Property(ticket => ticket.TicketId)
            .HasColumnName("ticket_id");
        builder.Property(ticket => ticket.UserId)
            .HasColumnName("user_id")
            .IsRequired();
        builder.Property(ticket => ticket.TenantId)
            .HasColumnName("tenant_id");
        builder.Property(ticket => ticket.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();
        builder.Property(ticket => ticket.ClosedAt)
            .HasColumnName("closed_at");
        builder.Property(ticket => ticket.Status)
            .HasColumnName("status")
            .HasConversion<int>()
            .IsRequired();
        builder.Property(ticket => ticket.AdminId)
            .HasColumnName("admin_id");
        builder.Property(ticket => ticket.Details)
            .HasColumnName("detalles")
            .HasMaxLength(2000)
            .IsRequired();

        builder.HasOne(ticket => ticket.User)
            .WithMany()
            .HasForeignKey(ticket => ticket.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(ticket => ticket.Tenant)
            .WithMany()
            .HasForeignKey(ticket => ticket.TenantId)
            .OnDelete(DeleteBehavior.SetNull);
        builder.HasOne(ticket => ticket.Admin)
            .WithMany()
            .HasForeignKey(ticket => ticket.AdminId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(ticket => ticket.UserId);
        builder.HasIndex(ticket => ticket.TenantId);
        builder.HasIndex(ticket => ticket.Status);
    }
}
