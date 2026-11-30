using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Features.Psychologists.Validators;
using Xunit;

namespace PsyLink.Tests;

public sealed class AvailabilityDateValidationTests
{
    private static readonly DateTimeOffset UtcAfterTegucigalpaMidnight =
        new(2026, 11, 30, 4, 55, 0, TimeSpan.Zero);

    [Fact]
    public void Validator_AcceptsTodayAndFutureUsingSelectedTimezone()
    {
        var validator = CreateValidator(UtcAfterTegucigalpaMidnight);

        Assert.True(validator.Validate(CreateQuery(new DateOnly(2026, 11, 29))).IsValid);
        Assert.True(validator.Validate(CreateQuery(new DateOnly(2026, 11, 30))).IsValid);
    }

    [Fact]
    public void Validator_RejectsYesterdayUsingSelectedTimezone()
    {
        var validation = CreateValidator(UtcAfterTegucigalpaMidnight)
            .Validate(CreateQuery(new DateOnly(2026, 11, 28)));

        Assert.False(validation.IsValid);
        Assert.Contains(
            validation.Errors,
            error => error.ErrorMessage == "La fecha inicial no puede ser anterior a hoy.");
    }

    [Fact]
    public void Validator_ReportsMissingTimezoneAsValidationError()
    {
        var validation = CreateValidator(UtcAfterTegucigalpaMidnight)
            .Validate(CreateQuery(new DateOnly(2026, 11, 30), string.Empty));

        Assert.False(validation.IsValid);
        Assert.Contains(
            validation.Errors,
            error => error.ErrorMessage == "La zona horaria especificada no es válida.");
    }

    private static GetPsychologistAvailabilityValidator CreateValidator(
        DateTimeOffset utcNow) =>
        new(new FixedTimeProvider(utcNow));

    private static GetPsychologistAvailabilityQuery CreateQuery(
        DateOnly date,
        string timezone = "America/Tegucigalpa") =>
        new(
            Guid.NewGuid(),
            new AvailabilityQueryDto
            {
                DateFrom = date,
                DateTo = date,
                DurationMinutes = 60,
                Timezone = timezone
            });

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
    }
}
