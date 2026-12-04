using System.Reflection;
using System.Text.Json;
using System.Text.Json.Serialization;
using Xunit;
using PsyLink.API;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Authentication.DTOs;
using PsyLink.Application.Features.Patients.DTOs;
using PsyLink.Application.Features.Shared.DTOs;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Features.Schedules.DTOs;
using PsyLink.Application.Features.Schedules.Services.Commands;
using PsyLink.Application.Features.Schedules.Validators;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Features.Psychologists.Validators;
using DomainWeekDay = PsyLink.Domain.Clinical.WeekDay;

namespace PsyLink.Tests;

public class DtoContractTests
{
    [Fact]
    public void ApiAssemblyDoesNotDefineDtoTypes()
    {
        var apiAssembly = typeof(DependencyInjection).Assembly;
        var violations = apiAssembly
            .GetTypes()
            .Where(type =>
                type.Name.EndsWith("Dto", StringComparison.Ordinal) ||
                type.Name.EndsWith("Dto`1", StringComparison.Ordinal))
            .Select(type => type.FullName)
            .ToArray();

        Assert.Empty(violations);
    }

    [Fact]
    public void ApplicationDtoNamesAreUnique()
    {
        var applicationAssembly = typeof(PageResponseDto<>).Assembly;
        var duplicates = applicationAssembly
            .GetTypes()
            .Where(type => type.Name.Contains("Dto", StringComparison.Ordinal))
            .GroupBy(type => type.Name.Replace("`1", string.Empty))
            .Where(group => group.Count() > 1)
            .Select(group => group.Key)
            .ToArray();

        Assert.Empty(duplicates);
    }

    [Fact]
    public void RequiredDocumentedDtoTypesExistInApplication()
    {
        var applicationAssembly = typeof(PageResponseDto<>).Assembly;
        string[] names =
        [
            "LoginRequestDto",
            "LoginResponseDto",
            "TenantCreateRequestDto",
            "TenantUpdateRequestDto",
            "TenantResponseDto",
            "UserCreateRequestDto",
            "UserResponseDto",
            "PatientCreateRequestDto",
            "PatientResponseDto",
            "AppointmentCreateRequestDto",
            "AppointmentResponseDto",
            "PageResponseDto`1",
            "RecordDetailResponseDto",
            "PrescriptionResponseDto"
        ];

        foreach (var name in names)
        {
            var found = applicationAssembly.GetTypes().Any(type =>
                type.Name.Equals(name, StringComparison.Ordinal));
            Assert.True(found, $"DTO documentado no encontrado: {name}");
        }
    }

    [Fact]
    public void SerializationUsesCamelCaseAndContractFormats()
    {
        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            Converters =
            {
                new JsonStringEnumConverter(allowIntegerValues: false),
                new TimeOnlyJsonConverter()
            }
        };

        var login = new LoginResponseDto
        {
            AccessToken = "token",
            TokenType = "Bearer",
            ExpiresIn = 3600,
            User = new UserSessionDto
            {
                UserId = Guid.NewGuid(),
                TenantId = null,
                Email = "admin@example.com",
                FirstName = "Ana",
                LastName = "Perez"
            }
        };
        var loginJson = JsonSerializer.Serialize(login, options);
        Assert.Contains("\"accessToken\"", loginJson);
        Assert.Contains("\"expiresIn\"", loginJson);

        var appointment = new AppointmentResponseDto
        {
            AppointmentId = Guid.NewGuid(),
            PatientId = Guid.NewGuid(),
            PsychologistId = Guid.NewGuid(),
            DateAt = new DateOnly(2026, 11, 20),
            StartsAt = new TimeOnly(10, 0),
            EndsAt = new TimeOnly(10, 50)
        };
        var appointmentJson = JsonSerializer.Serialize(appointment, options);
        Assert.Contains("\"2026-11-20\"", appointmentJson);
        Assert.Contains("\"10:00\"", appointmentJson);

        var page = new PageResponseDto<AppointmentResponseDto>(
            [appointment],
            1,
            20,
            1,
            1,
            false,
            false);
        var pageJson = JsonSerializer.Serialize(page, options);
        Assert.Contains("\"hasPrevious\":false", pageJson);
        Assert.Contains("\"hasNext\":false", pageJson);

        var patient = new PatientResponseDto
        {
            PatientId = Guid.NewGuid(),
            BirthDate = new DateOnly(1995, 6, 15),
            Age = 31
        };
        var patientJson = JsonSerializer.Serialize(patient, options);
        Assert.Contains("\"birthDate\"", patientJson);
    }

    [Fact]
    public void UpdateScheduleValidatorAcceptsValidDtoWeekDay()
    {
        var command = new UpdateWorkScheduleCommand(
            Guid.NewGuid(),
            new ScheduleRequestDto
            {
                WeekDay = WeekDay.Monday,
                StartsAt = new TimeOnly(9, 0),
                EndsAt = new TimeOnly(10, 0)
            });

        var validation = new UpdateWorkScheduleValidator().Validate(command);

        Assert.True(
            validation.IsValid,
            string.Join("; ", validation.Errors.Select(error => error.ErrorMessage)));
    }

    [Fact]
    public void UpdateScheduleValidatorRejectsUnknownDtoWeekDay()
    {
        var command = new UpdateWorkScheduleCommand(
            Guid.NewGuid(),
            new ScheduleRequestDto
            {
                WeekDay = (WeekDay)999,
                StartsAt = new TimeOnly(9, 0),
                EndsAt = new TimeOnly(10, 0)
            });

        var validation = new UpdateWorkScheduleValidator().Validate(command);

        Assert.Contains(
            validation.Errors,
            error => error.ErrorMessage == "El día de la semana no es válido.");
    }

    [Theory]
    [InlineData(1, DomainWeekDay.Monday)]
    [InlineData(2, DomainWeekDay.Tuesday)]
    [InlineData(3, DomainWeekDay.Wednesday)]
    [InlineData(4, DomainWeekDay.Thursday)]
    [InlineData(5, DomainWeekDay.Friday)]
    [InlineData(6, DomainWeekDay.Saturday)]
    [InlineData(7, DomainWeekDay.Sunday)]
    public void DtoWeekDayMapsToEveryDomainWeekDay(
        int dtoValue,
        DomainWeekDay expected)
    {
        var dtoDay = (WeekDay)dtoValue;

        Assert.Equal(expected, dtoDay.ToDomain());
    }

    [Fact]
    public void DtoWeekDayMappingRejectsUnknownValue()
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => ((WeekDay)999).ToDomain());
    }

    [Fact]
    public void SchedulePayloadWithNumericWeekDayAndSecondsDeserializesAndValidates()
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        options.Converters.Add(new WeekDayJsonConverter());
        options.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
        options.Converters.Add(new TimeOnlyJsonConverter());

        var schedule = JsonSerializer.Deserialize<ScheduleRequestDto>(
            "{\"weekDay\":1,\"startsAt\":\"09:49:40\",\"endsAt\":\"19:49:44\"}",
            options)
            ?? throw new InvalidOperationException("The schedule payload did not deserialize.");

        Assert.Equal(WeekDay.Monday, schedule.WeekDay);
        Assert.Equal(new TimeOnly(9, 49, 40), schedule.StartsAt);
        Assert.Equal(new TimeOnly(19, 49, 44), schedule.EndsAt);

        var command = new CreateWorkScheduleCommand(Guid.NewGuid(), schedule);
        var validation = new CreateWorkScheduleValidator().Validate(command);

        Assert.True(
            validation.IsValid,
            string.Join("; ", validation.Errors.Select(error => error.ErrorMessage)));
    }

    [Fact]
    public void AvailabilityAllowsCurrentLocalDateInTegucigalpa()
    {
        var timezone = TimeZoneInfo.FindSystemTimeZoneById("America/Tegucigalpa");
        var localToday = DateOnly.FromDateTime(
            TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, timezone).DateTime);
        var query = new GetPsychologistAvailabilityQuery(
            Guid.NewGuid(),
            new AvailabilityQueryDto
            {
                DateFrom = localToday,
                DateTo = localToday,
                DurationMinutes = 60,
                Timezone = "America/Tegucigalpa"
            });

        var validation = new GetPsychologistAvailabilityValidator(TimeProvider.System)
            .Validate(query);

        Assert.True(
            validation.IsValid,
            string.Join("; ", validation.Errors.Select(error => error.ErrorMessage)));
    }
}
