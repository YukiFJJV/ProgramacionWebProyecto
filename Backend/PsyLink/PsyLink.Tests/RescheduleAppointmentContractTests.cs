using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using PsyLink.Application.Features.Appointments;
using PsyLink.API.Middlewares;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services.Commands;
using PsyLink.Application.Features.Appointments.Validators;
using Xunit;

namespace PsyLink.Tests;

public sealed class RescheduleAppointmentContractTests
{
    [Fact]
    public async Task RescheduleRootJsonBindsToFlatCommandAndPassesValidation()
    {
        var appointmentId = Guid.NewGuid();
        const string body =
            """
            {
              "psychologistId": "c1b08727-3a4b-4b79-9f2d-c542ed2c0dc6",
              "dateAt": "2026-12-15",
              "startsAt": "09:00:00",
              "endsAt": "10:00:00"
            }
            """;

        var request = JsonSerializer.Deserialize<AppointmentUpdateRequestDto>(
            body,
            new JsonSerializerOptions(JsonSerializerDefaults.Web));

        Assert.NotNull(request);
        var command = new RescheduleAppointmentCommand(
            appointmentId,
            request.PsychologistId,
            request.DateAt,
            request.StartsAt,
            request.EndsAt);

        var result = await new RescheduleAppointmentValidator(TimeProvider.System).ValidateAsync(command);

        Assert.True(result.IsValid, string.Join("; ", result.Errors.Select(error => error.ErrorMessage)));
    }

    [Fact]
    public async Task RescheduleCommandRejectsAnEmptyUpdate()
    {
        var command = new RescheduleAppointmentCommand(
            Guid.NewGuid(),
            null,
            null,
            null,
            null);

        var result = await new RescheduleAppointmentValidator(TimeProvider.System).ValidateAsync(command);

        Assert.False(result.IsValid);
        Assert.Contains(
            result.Errors,
            error => error.ErrorMessage == "Debe especificar al menos un campo para reprogramar la cita.");
    }

    [Fact]
    public void RescheduleDateValidationUsesTegucigalpaDateAfterUtcMidnight()
    {
        var timeProvider = new FixedTimeProvider(
            new DateTimeOffset(2026, 12, 1, 0, 30, 0, TimeSpan.Zero));
        var validator = new RescheduleAppointmentValidator(timeProvider);

        var todayResult = validator.Validate(new RescheduleAppointmentCommand(
            Guid.NewGuid(),
            null,
            new DateOnly(2026, 11, 30),
            new TimeOnly(20, 0),
            new TimeOnly(21, 0)));
        var yesterdayResult = validator.Validate(new RescheduleAppointmentCommand(
            Guid.NewGuid(),
            null,
            new DateOnly(2026, 11, 29),
            new TimeOnly(20, 0),
            new TimeOnly(21, 0)));

        Assert.True(todayResult.IsValid);
        Assert.Contains(
            yesterdayResult.Errors,
            error => error.ErrorMessage == "La fecha de la cita no puede ser anterior a hoy.");
    }

    [Fact]
    public void AppointmentStartMustBeFutureInTegucigalpaTime()
    {
        var utcNow = new DateTimeOffset(2026, 12, 1, 0, 30, 0, TimeSpan.Zero);
        var validator = new RescheduleAppointmentValidator(new FixedTimeProvider(utcNow));

        Assert.True(AppointmentTimeRules.StartsInFuture(
            new DateOnly(2026, 11, 30),
            new TimeOnly(20, 0),
            utcNow));
        Assert.False(AppointmentTimeRules.StartsInFuture(
            new DateOnly(2026, 11, 30),
            new TimeOnly(18, 0),
            utcNow));
        Assert.Contains(
            validator.Validate(new RescheduleAppointmentCommand(
                Guid.NewGuid(),
                null,
                new DateOnly(2026, 11, 30),
                new TimeOnly(18, 0),
                new TimeOnly(19, 0))).Errors,
            error => error.ErrorMessage == "La fecha y hora de inicio de la cita deben ser futuras.");
    }

    [Fact]
    public async Task DevelopmentRoleOverridePreservesAuthenticatedUserAndTenantClaims()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var context = new DefaultHttpContext();
        context.User = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim("tenant_id", tenantId.ToString()),
            new Claim(ClaimTypes.Role, "ADMIN")
        ],
        authenticationType: "Bearer"));
        context.Request.Headers["X-Dev-Role"] = "PATIENT";

        var invokedNext = false;
        var middleware = new DevelopmentRoleMiddleware(_ =>
        {
            invokedNext = true;
            return Task.CompletedTask;
        });

        await middleware.InvokeAsync(context);

        Assert.True(invokedNext);
        Assert.Equal(userId.ToString(), context.User.FindFirstValue(ClaimTypes.NameIdentifier));
        Assert.Equal(tenantId.ToString(), context.User.FindFirstValue("tenant_id"));
        Assert.Equal("PATIENT", context.User.FindFirstValue(ClaimTypes.Role));
    }

    [Fact]
    public async Task DevelopmentTenantOverrideThatDiffersFromBearerTokenIsRejected()
    {
        var context = new DefaultHttpContext();
        context.User = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, Guid.NewGuid().ToString()),
            new Claim("tenant_id", Guid.NewGuid().ToString())
        ],
        authenticationType: "Bearer"));
        context.Request.Headers["X-Dev-Role"] = "PATIENT";
        context.Request.Headers["X-Dev-Tenant-Id"] = Guid.NewGuid().ToString();

        var invokedNext = false;
        var middleware = new DevelopmentRoleMiddleware(_ =>
        {
            invokedNext = true;
            return Task.CompletedTask;
        });

        await middleware.InvokeAsync(context);

        Assert.False(invokedNext);
        Assert.Equal(StatusCodes.Status400BadRequest, context.Response.StatusCode);
    }

    [Fact]
    public async Task DevelopmentRoleOverrideWithoutAuthenticatedUserIsRejected()
    {
        var context = new DefaultHttpContext();
        context.Request.Headers["X-Dev-Role"] = "PATIENT";
        var invokedNext = false;
        var middleware = new DevelopmentRoleMiddleware(_ =>
        {
            invokedNext = true;
            return Task.CompletedTask;
        });

        await middleware.InvokeAsync(context);

        Assert.False(invokedNext);
        Assert.Equal(StatusCodes.Status401Unauthorized, context.Response.StatusCode);
    }

    private sealed class FixedTimeProvider(DateTimeOffset utcNow) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => utcNow;
    }
}
