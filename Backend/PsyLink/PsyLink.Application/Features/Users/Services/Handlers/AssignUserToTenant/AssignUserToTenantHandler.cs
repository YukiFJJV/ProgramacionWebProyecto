using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Features.Users.Shared;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Services.Handlers.AssignUserToTenant;

public sealed class AssignUserToTenantHandler(
    IUserRepository userRepository,
    IPatientRepository patientRepository,
    IPsychologistRepository psychologistRepository,
    ITenantRepository tenantRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<AssignUserToTenantCommand, UserResponseDto>
{
    public async Task<UserResponseDto> Handle(
        AssignUserToTenantCommand request,
        CancellationToken cancellationToken)
    {
        var isAdmin = currentUser.RoleName == RoleNames.Admin;
        var isSuperAdmin = currentUser.RoleName == RoleNames.SuperAdmin;

        if (!currentUser.IsAuthenticated || (!isAdmin && !isSuperAdmin))
        {
            throw new ForbiddenException(
                "La operación requiere un administrador de empresa o un superadministrador.");
        }

        if (isAdmin &&
            (currentUser.TenantId is not Guid adminTenantId ||
             request.TenantId != adminTenantId))
        {
            throw new ForbiddenException(
                "Un administrador de empresa solo puede afiliar usuarios a su propio tenant.");
        }

        var tenant = await tenantRepository.GetByIdAsync(
            request.TenantId,
            cancellationToken)
            ?? throw new NotFoundException($"No se encontró el tenant {request.TenantId}.");

        if (!tenant.Active)
        {
            throw new BusinessRuleException("No se puede afiliar un usuario a un tenant inactivo.");
        }

        var user = await userRepository.GetByIdForTenantAssignmentAsync(
            request.UserId,
            cancellationToken)
            ?? throw new NotFoundException($"No se encontró el usuario {request.UserId}.");

        if (user.Role.Name is not (RoleNames.User or RoleNames.Patient or RoleNames.Psychologist))
        {
            throw new BusinessRuleException(
                "Solo se pueden afiliar usuarios con rol USER, PATIENT o PSYCHOLOGIST.");
        }

        if (user.TenantId != tenant.TenantId &&
            await userRepository.ExistsByEmailInTenantAsync(
                user.Email,
                tenant.TenantId,
                user.UserId,
                cancellationToken))
        {
            throw new ConflictException(
                "Ya existe una cuenta con ese correo electrónico en el tenant de destino.");
        }

        user.TenantId = tenant.TenantId;
        user.Tenant = tenant;

        var patient = await patientRepository.GetByUserIdForTenantAssignmentAsync(
            user.UserId,
            cancellationToken);
        if (patient is not null)
        {
            patient.TenantId = tenant.TenantId;
        }

        if (user.Role.Name == RoleNames.Psychologist)
        {
            var psychologist =
                await psychologistRepository.GetByUserIdForTenantAssignmentAsync(
                    user.UserId,
                    cancellationToken)
                ?? throw new NotFoundException(
                    "No se encontró el perfil profesional asociado al usuario.");
            psychologist.TenantId = tenant.TenantId;
            psychologist.Tenant = tenant;
        }

        await userRepository.SaveChangesAsync(cancellationToken);

        return UserDtoMapper.ToResponse(user);
    }
}
