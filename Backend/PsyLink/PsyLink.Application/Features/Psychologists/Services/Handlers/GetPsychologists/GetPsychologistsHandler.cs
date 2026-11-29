using MediatR;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Features.Shared.DTOs;
using PsyLink.Application.Features.Specialties.DTOs;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Psychologists.Services.Handlers.GetPsychologists;

public sealed class GetPsychologistsHandler(
    IPsychologistRepository psychologistRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetPsychologistsQuery, PageResponseDto<PsychologistSummaryResponseDto>>
{
    public async Task<PageResponseDto<PsychologistSummaryResponseDto>> Handle(
        GetPsychologistsQuery request,
        CancellationToken cancellationToken)
    {
        Guid? tenantId;
        if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            tenantId = AdminTenantScope.Resolve(currentUser);
        }
        else if ((currentUser.RoleName is RoleNames.User or RoleNames.Patient or RoleNames.Psychologist) &&
                 currentUser.TenantId is Guid currentTenantId &&
                 currentTenantId != Guid.Empty)
        {
            tenantId = currentTenantId;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La operación requiere un usuario autenticado dentro de una empresa.");
        }

        var (psychologists, totalCount) = await psychologistRepository.SearchByTenantAsync(
            tenantId,
            request.Search,
            request.SpecialtyId,
            request.AvailableOn,
            request.Page,
            request.PageSize,
            request.SortBy,
            request.SortDirection,
            cancellationToken);
        var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);

        var items = psychologists.Select(psychologist => new PsychologistSummaryResponseDto
            {
                PsychologistId = psychologist.PsychologistId,
                FirstName = psychologist.User.FirstName,
                LastName = psychologist.User.LastName,
                Specialty = new SpecialtyResponseDto
                {
                    SpecialtyId = psychologist.Specialty.SpecialtyId,
                    SpecialtyName = psychologist.Specialty.SpecialtyName
                },
                LicenseNumber = psychologist.LicenseNumber
            }).ToList();
        return new PageResponseDto<PsychologistSummaryResponseDto>(
            items,
            request.Page,
            request.PageSize,
            totalCount,
            totalPages,
            request.Page > 1,
            request.Page < totalPages);
    }
}
