using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Patients.DTOs;
using PsyLink.Application.Features.Patients.Services.Commands;
using PsyLink.Application.Features.Patients.Services.Handlers.GetPatients;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Patients.Services.Handlers.AssignPatientToTenant;

public sealed class AssignPatientToTenantHandler(
    IPatientRepository patientRepository,
    ITenantRepository tenantRepository,
    IUserRepository userRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<AssignPatientToTenantCommand, PatientResponseDto>
{
    public async Task<PatientResponseDto> Handle(
        AssignPatientToTenantCommand request,
        CancellationToken cancellationToken)
    {
        var isAdmin = currentUser.RoleName == RoleNames.Admin;
        var isSuperAdmin = currentUser.RoleName == RoleNames.SuperAdmin;

        if (!isAdmin && !isSuperAdmin)
        {
            throw new ForbiddenException(
                "La operación requiere un administrador de empresa o un superadministrador.");
        }

        if (isAdmin &&
            (currentUser.TenantId is not Guid adminTenantId ||
             request.TenantId != adminTenantId))
        {
            throw new ForbiddenException(
                "Un administrador de empresa solo puede asignar pacientes a su propio tenant.");
        }

        var tenant = await tenantRepository.GetByIdAsync(
            request.TenantId,
            cancellationToken)
            ?? throw new NotFoundException($"No se encontró el tenant {request.TenantId}.");

        if (!tenant.Active)
        {
            throw new BusinessRuleException("No se puede asignar un paciente a un tenant inactivo.");
        }

        var patient = await patientRepository.GetByIdForTenantAssignmentAsync(
            request.PatientId,
            cancellationToken)
            ?? throw new NotFoundException($"No se encontró el paciente {request.PatientId}.");

        if (patient.User is null)
        {
            throw new BusinessRuleException("El paciente no tiene una cuenta de usuario asociada.");
        }

        if (patient.TenantId != tenant.TenantId &&
            await userRepository.ExistsByEmailInTenantAsync(
                patient.User.Email,
                tenant.TenantId,
                patient.UserId,
                cancellationToken))
        {
            throw new ConflictException(
                "Ya existe una cuenta con ese correo electrónico en el tenant de destino.");
        }

        patient.TenantId = tenant.TenantId;
        patient.User.TenantId = tenant.TenantId;

        await patientRepository.UpdateAsync(patient, cancellationToken);

        return GetPatientsHandler.ToResponse(patient);
    }
}
