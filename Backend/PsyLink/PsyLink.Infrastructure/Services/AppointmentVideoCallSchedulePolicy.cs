using Microsoft.Extensions.Options;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;

namespace PsyLink.Infrastructure.Services;

public sealed class AppointmentVideoCallSchedulePolicy(
    IOptions<WebRtcOptions> options)
    : IVideoCallSchedulePolicy
{
    public VideoCallSchedule GetSchedule(Appointment appointment)
    {
        var timeZone = TimeZoneInfo.FindSystemTimeZoneById(
            options.Value.TimeZoneId);
        var localStart = appointment.DateAt.ToDateTime(appointment.StartsAt);
        var localEnd = appointment.DateAt.ToDateTime(appointment.EndsAt);

        return new VideoCallSchedule(
            ConvertLocalToUtc(localStart, timeZone),
            ConvertLocalToUtc(localEnd, timeZone));
    }

    public bool IsWithinJoinWindow(Appointment appointment, DateTimeOffset utcNow)
    {
        var schedule = GetSchedule(appointment);
        var earliestJoin = schedule.ScheduledStartUtc.AddMinutes(
            -options.Value.EarlyJoinMinutes);

        return utcNow >= earliestJoin &&
               utcNow <= schedule.ScheduledEndUtc;
    }

    private static DateTimeOffset ConvertLocalToUtc(
        DateTime localTime,
        TimeZoneInfo timeZone)
    {
        if (timeZone.IsInvalidTime(localTime))
        {
            throw new InvalidOperationException(
                $"La hora local de la cita '{localTime:O}' no existe en la zona horaria '{timeZone.Id}'.");
        }

        var utc = TimeZoneInfo.ConvertTimeToUtc(
            DateTime.SpecifyKind(localTime, DateTimeKind.Unspecified),
            timeZone);
        return new DateTimeOffset(utc);
    }
}
