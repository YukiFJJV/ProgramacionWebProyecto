using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Patients.DTOs;
using PsyLink.Application.Features.Diagnoses.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Patients.Services.Handlers.RegisterPatient;

public sealed class RegisterPatientHandler(
    IUserRepository userRepository,
    ITenantRepository tenantRepository,
    IPatientRepository patientRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<RegisterPatientCommand, PatientResponseDto>
{
    public async Task<PatientResponseDto> Handle(
        RegisterPatientCommand request,
        CancellationToken cancellationToken)
    {
        if (!currentUser.IsAuthenticated ||
            currentUser.RoleName != RoleNames.Patient ||
            currentUser.UserId == Guid.Empty ||
            currentUser.TenantId is not Guid tenantId ||
            tenantId == Guid.Empty)
        {
            throw new ForbiddenException(
                "La operación requiere un paciente autenticado con un tenant válido.");
        }

        var tenant = await tenantRepository.GetByIdAsync(tenantId, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la empresa {tenantId}.");

        if (!tenant.Active)
        {
            throw new BusinessRuleException("No se pueden registrar pacientes en una empresa inactiva.");
        }

        var user = await userRepository.GetByIdForTenantForUpdateAsync(
            currentUser.UserId,
            tenantId,
            cancellationToken)
            ?? throw new NotFoundException(
                "No se encontró el usuario autenticado en el tenant actual.");

        if (!user.Active || user.Role?.Name != RoleNames.Patient)
        {
            throw new ForbiddenException(
                "El usuario autenticado no tiene una cuenta activa con rol PATIENT.");
        }

        if (await patientRepository.ExistsByUserIdAsync(user.UserId, cancellationToken))
        {
            throw new ConflictException(
                "El usuario autenticado ya tiene un perfil de paciente.");
        }

        var patient = new Patient
        {
            PatientId = Guid.NewGuid(),
            UserId = user.UserId,
            TenantId = tenant.TenantId,
            BirthDate = request.BirthDate,
            Description = request.Description,
            User = user
        };

        await patientRepository.AddAsync(patient, cancellationToken);
        return new PatientResponseDto
        {
            PatientId = patient.PatientId,
            User = PsyLink.Application.Features.Users.Shared.UserDtoMapper.ToResponse(user),
            BirthDate = patient.BirthDate,
            Description = patient.Description,
            Age = patient.AgeOn(DateOnly.FromDateTime(DateTime.UtcNow))
        };
    }
}
