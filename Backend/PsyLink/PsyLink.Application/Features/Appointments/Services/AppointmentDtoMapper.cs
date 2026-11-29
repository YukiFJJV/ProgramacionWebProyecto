using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Patients.DTOs;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Specialties.DTOs;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Domain.Clinical;

namespace PsyLink.Application.Features.Appointments.Services;

internal static class AppointmentDtoMapper
{
    public static AppointmentResponseDto ToResponse(Appointment appointment) =>
        ToResponse(appointment, null, null);

    public static AppointmentResponseDto ToResponse(
        Appointment appointment,
        Patient? patient,
        Psychologist? psychologist)
    {
        var patientUser = (patient ?? appointment.Patient)?.User;
        var psychologistUser = (psychologist ?? appointment.Psychologist)?.User;

        return new AppointmentResponseDto
        {
            AppointmentId = appointment.AppointmentId,
            PatientId = appointment.PatientId,
            PatientName = patientUser is null
                ? null
                : $"{patientUser.FirstName} {patientUser.LastName}",
            PsychologistId = appointment.PsychologistId,
            PsychologistName = psychologistUser is null
                ? null
                : $"{psychologistUser.FirstName} {psychologistUser.LastName}",
            DateAt = appointment.DateAt,
            StartsAt = appointment.StartsAt,
            EndsAt = appointment.EndsAt,
            Status = appointment.Status
        };
    }

    public static AppointmentDetailResponseDto ToDetail(Appointment appointment)
    {
        var psychologist = appointment.Psychologist;
        if (psychologist?.User is not { } psychologistUser)
        {
            return new AppointmentDetailResponseDto
            {
                AppointmentId = appointment.AppointmentId,
                Patient = ToPatient(appointment.Patient),
                DateAt = appointment.DateAt,
                StartsAt = appointment.StartsAt,
                EndsAt = appointment.EndsAt,
                Status = appointment.Status
            };
        }

        return new AppointmentDetailResponseDto
        {
            AppointmentId = appointment.AppointmentId,
            Patient = ToPatient(appointment.Patient),
            Psychologist = new PsychologistSummaryResponseDto
            {
                PsychologistId = psychologist.PsychologistId,
                FirstName = psychologistUser.FirstName,
                LastName = psychologistUser.LastName,
                Specialty = psychologist.Specialty is { } specialty
                    ? new SpecialtyResponseDto
                    {
                        SpecialtyId = specialty.SpecialtyId,
                        SpecialtyName = specialty.SpecialtyName
                    }
                    : null,
                LicenseNumber = psychologist.LicenseNumber
            },
            DateAt = appointment.DateAt,
            StartsAt = appointment.StartsAt,
            EndsAt = appointment.EndsAt,
            Status = appointment.Status
        };
    }

    private static PatientResponseDto? ToPatient(Patient? patient)
    {
        if (patient?.User is not { } user)
        {
            return null;
        }

        return new PatientResponseDto
        {
            PatientId = patient.PatientId,
            User = new UserResponseDto
            {
                UserId = user.UserId,
                TenantId = user.TenantId ?? patient.TenantId,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Phone = user.Phone is null
                    ? null
                    : new PhoneNumberResponseDto
                    {
                        PhoneId = user.Phone.PhoneId,
                        PhoneNumber = user.Phone.Number
                    },
                Phones = (user.Phones.Count > 0 ? user.Phones : user.Phone is null
                        ? []
                        : [user.Phone])
                    .Select(phone => new PhoneNumberResponseDto
                    {
                        PhoneId = phone.PhoneId,
                        PhoneNumber = phone.Number
                    })
                    .ToList(),
                Role = user.Role is null
                    ? new RoleResponseDto()
                    : new RoleResponseDto
                    {
                        RoleId = user.Role.RoleId,
                        Name = user.Role.Name
                    }
            },
            BirthDate = patient.BirthDate,
            Description = patient.Description,
            Age = patient.AgeOn(DateOnly.FromDateTime(DateTime.UtcNow))
        };
    }
}
