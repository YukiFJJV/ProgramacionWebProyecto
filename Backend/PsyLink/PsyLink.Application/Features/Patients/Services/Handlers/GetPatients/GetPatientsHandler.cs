using MediatR;
using PsyLink.Application.Features.Patients.DTOs;
using PsyLink.Application.Features.Diagnoses.Services.Queries;
using PsyLink.Application.Features.Shared.DTOs;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Features.Users.Services.Handlers.CreateUser;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Patients.Services.Handlers.GetPatients;

public sealed class GetPatientsHandler(
    IPatientRepository patientRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetPatientsQuery, PageResponseDto<PatientResponseDto>>
{
    public async Task<PageResponseDto<PatientResponseDto>> Handle(
        GetPatientsQuery request,
        CancellationToken cancellationToken)
    {
        Guid? tenantId;
        Guid? psychologistUserId = null;
        if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            tenantId = AdminTenantScope.Resolve(currentUser);
        }
        else
        {
            var scope = PatientAccess.EnsurePsychologist(currentUser);
            tenantId = scope.TenantId;
            psychologistUserId = scope.UserId;
        }

        var (patients, totalCount) = await patientRepository.SearchByTenantAsync(
            tenantId,
            request.Search,
            request.PsychologistId,
            request.Page,
            request.PageSize,
            request.SortBy,
            request.SortDirection,
            psychologistUserId,
            cancellationToken);

        var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);
        return new PageResponseDto<PatientResponseDto>(
            patients.Select(ToResponse).ToList(),
            request.Page,
            request.PageSize,
            totalCount,
            totalPages,
            request.Page > 1,
            request.Page < totalPages);
    }

    internal static PatientResponseDto ToResponse(PsyLink.Domain.Clinical.Patient patient) =>
        new()
        {
            PatientId = patient.PatientId,
            User = PsyLink.Application.Features.Users.Shared.UserDtoMapper.ToResponse(patient.User),
            BirthDate = patient.BirthDate,
            Description = patient.Description,
            Age = patient.AgeOn(DateOnly.FromDateTime(DateTime.UtcNow))
        };
}
