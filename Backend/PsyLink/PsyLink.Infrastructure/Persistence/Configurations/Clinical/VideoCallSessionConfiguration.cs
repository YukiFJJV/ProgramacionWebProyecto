using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PsyLink.Domain.Clinical;

namespace PsyLink.Infrastructure.Persistence.Configurations.Clinical;

public sealed class VideoCallSessionConfiguration
    : IEntityTypeConfiguration<VideoCallSession>
{
    public void Configure(EntityTypeBuilder<VideoCallSession> builder)
    {
        builder.ToTable("video_call_sessions");
        builder.HasKey(session => session.Id);

        builder.Property(session => session.Id)
            .HasColumnName("id")
            .ValueGeneratedNever();
        builder.Property(session => session.AppointmentId)
            .HasColumnName("appointment_id")
            .IsRequired();
        builder.Property(session => session.ClientUserId)
            .HasColumnName("client_user_id")
            .IsRequired();
        builder.Property(session => session.PsychologistUserId)
            .HasColumnName("psychologist_user_id")
            .IsRequired();
        builder.Property(session => session.Status)
            .HasColumnName("status")
            .HasConversion<int>()
            .IsRequired();
        builder.Property(session => session.ClientJoinedWaitingAtUtc)
            .HasColumnName("client_joined_waiting_at_utc")
            .HasColumnType("timestamp with time zone");
        builder.Property(session => session.PsychologistJoinedWaitingAtUtc)
            .HasColumnName("psychologist_joined_waiting_at_utc")
            .HasColumnType("timestamp with time zone");
        builder.Property(session => session.CallStartedAtUtc)
            .HasColumnName("call_started_at_utc")
            .HasColumnType("timestamp with time zone");
        builder.Property(session => session.CallEndedAtUtc)
            .HasColumnName("call_ended_at_utc")
            .HasColumnType("timestamp with time zone");

        builder.HasIndex(session => session.AppointmentId)
            .IsUnique();

        builder.HasOne<Appointment>()
            .WithOne()
            .HasForeignKey<VideoCallSession>(session => session.AppointmentId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
