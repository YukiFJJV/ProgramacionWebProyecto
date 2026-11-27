using MediatR;
using PsyLink.Application.Features.Laboratories.DTOs;
using PsyLink.Application.Features.Laboratories.Services;
using PsyLink.Application.Features.Medications.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Medications.Services.Handlers.GetLaboratories;

public sealed class GetLaboratoriesHandler(
    ILaboratoryRepository laboratoryRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetLaboratoriesQuery, IReadOnlyList<LaboratoryResponseDto>>
{
    public async Task<IReadOnlyList<LaboratoryResponseDto>> Handle(
        GetLaboratoriesQuery request,
        CancellationToken cancellationToken)
    {
        EnsureAdmin();
        var laboratories = await laboratoryRepository.GetAllAsync(cancellationToken);
        return laboratories
            .Select(laboratory => LaboratoryResponseMapper.ToResponse(
                laboratory,
                laboratory.Phone))
            .ToList();
    }

    private void EnsureAdmin()
    {
        if (currentUser.RoleName != RoleNames.Admin)
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException("La operación requiere el rol ADMIN.");
        }
    }
}
