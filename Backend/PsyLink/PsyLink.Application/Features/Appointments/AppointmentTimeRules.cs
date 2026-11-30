namespace PsyLink.Application.Features.Appointments;

public static class AppointmentTimeRules
{
    private static readonly TimeZoneInfo BusinessTimeZone =
        TimeZoneInfo.FindSystemTimeZoneById("America/Tegucigalpa");

    public static DateOnly GetBusinessDate(DateTimeOffset utcNow) =>
        DateOnly.FromDateTime(
            TimeZoneInfo.ConvertTime(utcNow, BusinessTimeZone).DateTime);

    public static bool StartsInFuture(
        DateOnly date,
        TimeOnly time,
        DateTimeOffset utcNow)
    {
        var localStart = DateTime.SpecifyKind(
            date.ToDateTime(time),
            DateTimeKind.Unspecified);
        if (BusinessTimeZone.IsInvalidTime(localStart))
        {
            return false;
        }

        var startUtc = TimeZoneInfo.ConvertTimeToUtc(localStart, BusinessTimeZone);
        return startUtc > utcNow.UtcDateTime;
    }
}
