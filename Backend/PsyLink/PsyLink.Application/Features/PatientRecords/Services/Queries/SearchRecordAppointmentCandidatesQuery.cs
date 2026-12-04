using MediatR;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Features.Shared.DTOs;

namespace PsyLink.Application.Features.PatientRecords.Services.Queries;

public sealed record SearchRecordAppointmentCandidatesQuery(
    string? PatientName,
    string? PatientEmail,
    DateOnly? DateAt,
    int Page,
    int PageSize)
    : IRequest<PageResponseDto<RecordAppointmentCandidateDto>>;
