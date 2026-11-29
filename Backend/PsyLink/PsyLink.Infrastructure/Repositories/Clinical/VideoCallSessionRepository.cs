using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Infrastructure.Persistence;

namespace PsyLink.Infrastructure.Repositories.Clinical;

public sealed class VideoCallSessionRepository(
    ApplicationDbContext dbContext)
    : IVideoCallSessionRepository
{
    public Task<VideoCallSession?> GetByAppointmentIdAsync(
        Guid appointmentId,
        CancellationToken cancellationToken = default) =>
        dbContext.VideoCallSessions
            .SingleOrDefaultAsync(
                session => session.AppointmentId == appointmentId,
                cancellationToken);

    public async Task AddAsync(
        VideoCallSession session,
        CancellationToken cancellationToken = default) =>
        await dbContext.VideoCallSessions.AddAsync(session, cancellationToken);

    public Task UpdateAsync(
        VideoCallSession session,
        CancellationToken cancellationToken = default)
    {
        dbContext.VideoCallSessions.Update(session);
        return Task.CompletedTask;
    }
}
