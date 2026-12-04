using MediatR;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Features.PatientRecords.Services;
using PsyLink.Application.Features.PatientRecords.Services.Queries;
using PsyLink.Application.Features.Shared.DTOs;
using PsyLink.Application.Interfaces;

namespace PsyLink.Application.Features.PatientRecords.Services.Handlers.SearchPatientRecords;

public sealed class SearchPatientRecordsHandler(
    IPatientRecordRepository recordRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<
        SearchPatientRecordsQuery,
        PageResponseDto<RecordSearchResultDto>>
{
    public async Task<PageResponseDto<RecordSearchResultDto>> Handle(
        SearchPatientRecordsQuery request,
        CancellationToken cancellationToken)
    {
        var tenantId = PatientRecordAccess.RequirePsychologistTenant(currentUser);
        var (items, totalCount) = await recordRepository.SearchByPatientAsync(
            tenantId,
            currentUser.UserId,
            request.Search,
            request.Page,
            request.PageSize,
            cancellationToken);

        var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);
        return new PageResponseDto<RecordSearchResultDto>(
            items,
            request.Page,
            request.PageSize,
            totalCount,
            totalPages,
            request.Page > 1,
            request.Page < totalPages);
    }
}
