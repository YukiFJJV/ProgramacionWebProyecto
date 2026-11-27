using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Laboratories.DTOs;
using PsyLink.Application.Features.Laboratories.Services.Commands;
using PsyLink.Application.Features.Laboratories.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Laboratories.Services.Handlers.UpdateLaboratory;

public sealed class UpdateLaboratoryHandler(
    ILaboratoryRepository laboratoryRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<UpdateLaboratoryCommand, LaboratoryResponseDto>
{
    public async Task<LaboratoryResponseDto> Handle(
        UpdateLaboratoryCommand request,
        CancellationToken cancellationToken)
    {
        EnsureAdmin();

        var laboratory = await laboratoryRepository.GetByIdAsync(
            request.LaboratoryId,
            cancellationToken)
            ?? throw new NotFoundException($"No se encontró el laboratorio {request.LaboratoryId}.");

        var phone = request.Laboratory.PhoneId is Guid phoneId
            ? await laboratoryRepository.GetPhoneByIdAsync(phoneId, cancellationToken)
                ?? throw new NotFoundException($"No se encontró el teléfono {phoneId}.")
            : null;

        laboratory.PhoneId = phone?.PhoneId;
        laboratory.Name = request.Laboratory.Name.Trim();

        await laboratoryRepository.UpdateAsync(laboratory, cancellationToken);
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
