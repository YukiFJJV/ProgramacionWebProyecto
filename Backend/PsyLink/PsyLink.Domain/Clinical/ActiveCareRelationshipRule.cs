namespace PsyLink.Domain.Clinical;

public static class ActiveCareRelationshipRule
{
    public const string TimeZoneId = "America/Tegucigalpa";

    public static (DateOnly Date, TimeOnly Time) GetLocalNow(TimeProvider timeProvider)
    {
        var timezone = TimeZoneInfo.FindSystemTimeZoneById(TimeZoneId);
        var local = TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), timezone);
        return (DateOnly.FromDateTime(local.DateTime),
                TimeOnly.FromDateTime(local.DateTime));
    }

    public static bool OccurredBy(
        Appointment appointment,
        DateOnly localDate,
        TimeOnly localTime) =>
        appointment.Status != AppointmentStatus.Cancelled &&
        (appointment.DateAt < localDate ||
         (appointment.DateAt == localDate && appointment.StartsAt <= localTime));
}
