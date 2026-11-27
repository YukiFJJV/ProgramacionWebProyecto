using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Schedules.Services.Handlers.CreateWorkSchedule;
using PsyLink.Application.Features.Specialties.DTOs;
using PsyLink.Application.Features.Users.Shared;
using PsyLink.Domain.Clinical;

namespace PsyLink.Application.Features.Psychologists.Services;

internal static class PsychologistProfileResponseMapper
{
    public static PsychologistDetailResponseDto ToResponse(
        Psychologist psychologist,
        IReadOnlyList<WorkSchedule> schedules) =>
        new()
        {
            PsychologistId = psychologist.PsychologistId,
            User = UserDtoMapper.ToResponse(psychologist.User),
            Specialty = new SpecialtyResponseDto
            {
                SpecialtyId = psychologist.Specialty.SpecialtyId,
                SpecialtyName = psychologist.Specialty.SpecialtyName
            },
            LicenseNumber = psychologist.LicenseNumber,
            Biography = psychologist.Biography,
            Schedules = schedules.Select(CreateWorkScheduleHandler.ToResponse).ToList()
        };
}
