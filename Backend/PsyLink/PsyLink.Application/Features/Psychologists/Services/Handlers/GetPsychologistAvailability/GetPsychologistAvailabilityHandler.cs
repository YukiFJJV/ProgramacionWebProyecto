using MediatR;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Psychologists.Services.Handlers.GetPsychologistAvailability;

public sealed class GetPsychologistAvailabilityHandler(
    IPsychologistRepository psychologistRepository,
    IWorkScheduleRepository workScheduleRepository,
    IAppointmentRepository appointmentRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetPsychologistAvailabilityQuery, IReadOnlyList<AvailabilityResponseDto>>
{
    public async Task<IReadOnlyList<AvailabilityResponseDto>> Handle(
        GetPsychologistAvailabilityQuery request,
        CancellationToken cancellationToken)
    {
        Guid? tenantScope;
        if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            tenantScope = AdminTenantScope.Resolve(currentUser);
        }
        else if (currentUser.RoleName is RoleNames.Patient or RoleNames.Psychologist &&
                 currentUser.TenantId is Guid tenantId &&
                 tenantId != Guid.Empty)
        {
            tenantScope = tenantId;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La consulta de disponibilidad requiere un administrador, paciente o psicólogo autenticado.");
        }

        var psychologist = await psychologistRepository.GetByIdForTenantAsync(
                request.PsychologistId,
                tenantScope,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el psicólogo {request.PsychologistId}.");
        if (!psychologist.User.Active)
        {
            throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el psicólogo {request.PsychologistId}.");
        }

        if (request.Availability.ExcludeAppointmentId is Guid excludedAppointmentId)
        {
            var excludedAppointment = await appointmentRepository.GetByIdForTenantAsync(
                    excludedAppointmentId,
                    psychologist.TenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    $"No se encontró la cita {excludedAppointmentId}.");
            var belongsToCurrentUser = currentUser.RoleName switch
            {
                RoleNames.Admin or RoleNames.SuperAdmin => true,
                RoleNames.Patient => excludedAppointment.Patient?.UserId == currentUser.UserId,
                RoleNames.Psychologist => excludedAppointment.Psychologist?.UserId == currentUser.UserId,
                _ => false
            };
            var canExcludeAppointment =
                excludedAppointment.PsychologistId == psychologist.PsychologistId &&
                belongsToCurrentUser;
            if (!canExcludeAppointment)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "Solo puedes excluir una cita propia del psicólogo consultado.");
            }
        }

        var schedules = await workScheduleRepository.GetByPsychologistAsync(
            psychologist.PsychologistId,
            psychologist.TenantId,
            cancellationToken);
        var appointments = await appointmentRepository.GetByPsychologistAndDateRangeAsync(
            psychologist.PsychologistId,
            request.Availability.DateFrom,
            request.Availability.DateTo,
            cancellationToken);
        var timezone = TimeZoneInfo.FindSystemTimeZoneById(request.Availability.Timezone);
        var duration = TimeSpan.FromMinutes(request.Availability.DurationMinutes
            ?? throw new PsyLink.Application.Common.Exceptions.ConflictException("La duración de los slots debe especificarse."));
        var now = TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, timezone);
        var result = new List<AvailabilityResponseDto>();

        for (var date = request.Availability.DateFrom;
             date <= request.Availability.DateTo;
             date = date.AddDays(1))
        {
            var day = date.ToWeekDay();
            var response = new AvailabilityResponseDto
            {
                PsychologistId = psychologist.PsychologistId,
                Date = date
            };

            foreach (var schedule in schedules.Where(schedule => schedule.WeekDay == day))
            {
                var startsAt = schedule.StartsAt;
                while (startsAt.ToTimeSpan() + duration <= schedule.EndsAt.ToTimeSpan())
                {
                    var endsAt = TimeOnly.FromTimeSpan(startsAt.ToTimeSpan() + duration);
                    if (IsFuture(date, startsAt, now, timezone) &&
                        IsValidLocalTime(date, startsAt, timezone) &&
                        IsValidLocalTime(date, endsAt, timezone) &&
                        !appointments.Any(appointment =>
                            (!request.Availability.ExcludeAppointmentId.HasValue ||
                             appointment.AppointmentId != request.Availability.ExcludeAppointmentId.Value) &&
                            appointment.Status is AppointmentStatus.Pending or AppointmentStatus.Confirmed &&
                            appointment.DateAt == date &&
                            startsAt < appointment.EndsAt &&
                            appointment.StartsAt < endsAt))
                    {
                        response.Slots.Add(new AvailabilitySlotDto
                        {
                            StartsAt = ToDateTimeOffset(date, startsAt, timezone),
                            EndsAt = ToDateTimeOffset(date, endsAt, timezone)
                        });
                    }

                    startsAt = TimeOnly.FromTimeSpan(startsAt.ToTimeSpan() + duration);
                }
            }

            result.Add(response);
        }

        return result;
    }

    private static bool IsFuture(
        DateOnly date,
        TimeOnly startsAt,
        DateTimeOffset now,
        TimeZoneInfo timezone)
    {
        var localNow = TimeZoneInfo.ConvertTime(now, timezone);
        var localDate = DateOnly.FromDateTime(localNow.DateTime);
        return date > localDate || (date == localDate && startsAt > TimeOnly.FromDateTime(localNow.DateTime));
    }

    private static DateTimeOffset ToDateTimeOffset(DateOnly date, TimeOnly time, TimeZoneInfo timezone)
    {
        var local = DateTime.SpecifyKind(date.ToDateTime(time), DateTimeKind.Unspecified);
        return new DateTimeOffset(TimeZoneInfo.ConvertTimeToUtc(local, timezone), TimeSpan.Zero);
    }

    private static bool IsValidLocalTime(DateOnly date, TimeOnly time, TimeZoneInfo timezone)
    {
        var local = DateTime.SpecifyKind(date.ToDateTime(time), DateTimeKind.Unspecified);
        return !timezone.IsInvalidTime(local);
    }
}
