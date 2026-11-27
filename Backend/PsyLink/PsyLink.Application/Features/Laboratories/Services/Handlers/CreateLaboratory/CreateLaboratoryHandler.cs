using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Laboratories.DTOs;
using PsyLink.Application.Features.Laboratories.Services.Commands;
using PsyLink.Application.Features.Laboratories.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Pharmacy;

namespace PsyLink.Application.Features.Laboratories.Services.Handlers.CreateLaboratory;

public sealed class CreateLaboratoryHandler(
    ILaboratoryRepository laboratoryRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<CreateLaboratoryCommand, LaboratoryResponseDto>
{
    public async Task<LaboratoryResponseDto> Handle(
        CreateLaboratoryCommand request,
        CancellationToken cancellationToken)
    {
        EnsureAdmin();

        var phone = request.Laboratory.PhoneId is Guid phoneId
            ? await laboratoryRepository.GetPhoneByIdAsync(phoneId, cancellationToken)
                ?? throw new NotFoundException($"No se encontró el teléfono {phoneId}.")
            : null;

        var laboratory = new Laboratory
        {
            LaboratoryId = Guid.NewGuid(),
            PhoneId = phone?.PhoneId,
            Name = request.Laboratory.Name.Trim()
        };

        await laboratoryRepository.AddAsync(laboratory, cancellationToken);
        return LaboratoryResponseMapper.ToResponse(laboratory, phone);
    }

    private void EnsureAdmin()
    {
        if (currentUser.RoleName != RoleNames.Admin)
        {
            throw new ForbiddenException("La operación requiere el rol ADMIN.");
        }
    }
}
