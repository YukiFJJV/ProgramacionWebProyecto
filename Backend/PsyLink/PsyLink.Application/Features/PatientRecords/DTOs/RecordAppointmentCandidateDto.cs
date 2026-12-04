namespace PsyLink.Application.Features.PatientRecords.DTOs;

public sealed record RecordAppointmentCandidateDto(
    Guid AppointmentId,
    Guid PatientId,
    string PatientName,
    string PatientEmail,
    DateOnly DateAt,
    TimeOnly StartsAt,
    TimeOnly EndsAt);
