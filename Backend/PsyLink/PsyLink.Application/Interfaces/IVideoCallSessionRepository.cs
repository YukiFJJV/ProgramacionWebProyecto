using PsyLink.Domain.Clinical;

namespace PsyLink.Application.Interfaces;

public interface IVideoCallSessionRepository
{
    Task<VideoCallSession?> GetByAppointmentIdAsync(
        Guid appointmentId,
        CancellationToken cancellationToken = default);

    Task AddAsync(
        VideoCallSession session,
        CancellationToken cancellationToken = default);

    Task UpdateAsync(
        VideoCallSession session,
        CancellationToken cancellationToken = default);
}
