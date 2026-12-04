using MediatR;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Features.Shared.DTOs;

namespace PsyLink.Application.Features.PatientRecords.Services.Queries;

public sealed record SearchPatientRecordsQuery(
    string Search,
    int Page,
    int PageSize)
    : IRequest<PageResponseDto<RecordSearchResultDto>>;
