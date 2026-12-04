namespace PsyLink.Application.Features.PatientRecords.DTOs;

public sealed record RecordSearchResultDto(
    Guid RecordId,
    string PatientFirstName,
    string PatientLastName,
    string PatientEmail);
