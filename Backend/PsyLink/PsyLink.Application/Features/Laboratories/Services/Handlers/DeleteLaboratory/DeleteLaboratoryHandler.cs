using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Laboratories.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Laboratories.Services.Handlers.DeleteLaboratory;

public sealed class DeleteLaboratoryHandler(
    ILaboratoryRepository laboratoryRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<DeleteLaboratoryCommand, Unit>
{
    public async Task<Unit> Handle(
        DeleteLaboratoryCommand request,
        CancellationToken cancellationToken)
    {
        EnsureAdmin();

        if (await laboratoryRepository.GetByIdAsync(
                request.LaboratoryId,
                cancellationToken) is null)
        {
            throw new NotFoundException($"No se encontró el laboratorio {request.LaboratoryId}.");
        }

        if (await laboratoryRepository.HasMedicationsAsync(
                request.LaboratoryId,
                cancellationToken))
        {
            throw new ConflictException(
                "No se puede eliminar el laboratorio porque tiene medicamentos asociados.");
        }

        if (!await laboratoryRepository.DeleteAsync(
                request.LaboratoryId,
                cancellationToken))
        {
            throw new NotFoundException($"No se encontró el laboratorio {request.LaboratoryId}.");
        }

        return Unit.Value;
    }

    private void EnsureAdmin()
    {
        if (currentUser.RoleName != RoleNames.Admin)
        {
            throw new ForbiddenException("La operación requiere el rol ADMIN.");
        }
    }
}
