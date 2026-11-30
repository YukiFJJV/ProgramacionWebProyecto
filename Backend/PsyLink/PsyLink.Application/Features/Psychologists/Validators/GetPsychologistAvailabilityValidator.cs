using FluentValidation;
using PsyLink.Application.Features.Psychologists.Services.Queries;

namespace PsyLink.Application.Features.Psychologists.Validators;

public sealed class GetPsychologistAvailabilityValidator
    : AbstractValidator<GetPsychologistAvailabilityQuery>
{
    private readonly TimeProvider _timeProvider;

    public GetPsychologistAvailabilityValidator(TimeProvider timeProvider)
    {
        _timeProvider = timeProvider;

        RuleFor(query => query.PsychologistId).NotEmpty();
        RuleFor(query => query.Availability).NotNull();
        When(query => query.Availability is not null, () =>
        {
            RuleFor(query => query.Availability.DateFrom)
                .Must((query, date) => date >= GetLocalToday(
                    query.Availability.Timezone,
                    _timeProvider.GetUtcNow()))
                .WithMessage("La fecha inicial no puede ser anterior a hoy.");
            RuleFor(query => query.Availability.DateTo)
                .Must((query, dateTo) =>
                    dateTo >= query.Availability.DateFrom &&
                    dateTo.DayNumber - query.Availability.DateFrom.DayNumber <= 31)
                .WithMessage("El rango debe ser válido y no puede superar 31 días.");
            RuleFor(query => query.Availability.DurationMinutes)
                .NotNull()
                .GreaterThan(0)
                .LessThanOrEqualTo(1440)
                .WithMessage("Debe especificar una duración válida en minutos.");
            RuleFor(query => query.Availability.ExcludeAppointmentId)
                .Must(appointmentId =>
                    !appointmentId.HasValue || appointmentId.Value != Guid.Empty)
                .WithMessage("El identificador de la cita a excluir no es válido.");
            RuleFor(query => query.Availability.Timezone)
                .NotEmpty()
                .Must(IsTimeZoneValid)
                .WithMessage("La zona horaria especificada no es válida.");
        });
    }

    private static bool IsTimeZoneValid(string timezone)
    {
        if (string.IsNullOrWhiteSpace(timezone))
        {
            return false;
        }

        try
        {
            _ = TimeZoneInfo.FindSystemTimeZoneById(timezone);
            return true;
        }
        catch (TimeZoneNotFoundException)
        {
            return false;
        }
        catch (InvalidTimeZoneException)
        {
            return false;
        }
    }

    private static DateOnly GetLocalToday(
        string timezone,
        DateTimeOffset utcNow)
    {
        if (string.IsNullOrWhiteSpace(timezone))
        {
            return DateOnly.FromDateTime(utcNow.UtcDateTime);
        }

        try
        {
            var localNow = TimeZoneInfo.ConvertTime(
                utcNow,
                TimeZoneInfo.FindSystemTimeZoneById(timezone));
            return DateOnly.FromDateTime(localNow.DateTime);
        }
        catch (TimeZoneNotFoundException)
        {
            return DateOnly.FromDateTime(utcNow.UtcDateTime);
        }
        catch (InvalidTimeZoneException)
        {
            return DateOnly.FromDateTime(utcNow.UtcDateTime);
        }
    }
}
