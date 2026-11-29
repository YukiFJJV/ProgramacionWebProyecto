using PsyLink.Domain.Clinical;

namespace PsyLink.Application.Interfaces;

public interface IVideoCallSchedulePolicy
{
    VideoCallSchedule GetSchedule(Appointment appointment);

    bool IsWithinJoinWindow(Appointment appointment, DateTimeOffset utcNow);
}

public sealed record VideoCallSchedule(
    DateTimeOffset ScheduledStartUtc,
    DateTimeOffset ScheduledEndUtc);
