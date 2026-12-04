namespace PsyLink.Application.Features.Schedules.DTOs;

public static class WeekDayMapper
{
    public static PsyLink.Domain.Clinical.WeekDay ToDomain(this WeekDay day) =>
        day switch
        {
            WeekDay.Monday => PsyLink.Domain.Clinical.WeekDay.Monday,
            WeekDay.Tuesday => PsyLink.Domain.Clinical.WeekDay.Tuesday,
            WeekDay.Wednesday => PsyLink.Domain.Clinical.WeekDay.Wednesday,
            WeekDay.Thursday => PsyLink.Domain.Clinical.WeekDay.Thursday,
            WeekDay.Friday => PsyLink.Domain.Clinical.WeekDay.Friday,
            WeekDay.Saturday => PsyLink.Domain.Clinical.WeekDay.Saturday,
            WeekDay.Sunday => PsyLink.Domain.Clinical.WeekDay.Sunday,
            _ => throw new ArgumentOutOfRangeException(
                nameof(day),
                day,
                "El día de la semana no es válido.")
        };
}
