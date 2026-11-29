using FluentValidation;
using MediatR;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Services.Handlers.UpdateUser;

public sealed class UpdateUserHandler(
    IUserRepository userRepository,
    IPatientRepository patientRepository,
    IPsychologistRepository psychologistRepository,
    ISpecialtyRepository specialtyRepository,
    ITenantRepository tenantRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<UpdateUserCommand, UserResponseDto>
{
    public async Task<UserResponseDto> Handle(
        UpdateUserCommand request,
        CancellationToken cancellationToken)
    {
        var tenantId = AdminTenantScope.Resolve(currentUser);
        var user = await userRepository.GetByIdForTenantForUpdateAsync(
            request.UserId,
            tenantId,
            cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el usuario {request.UserId}.");
        var userTenantId = user.TenantId
            ?? throw new PsyLink.Application.Common.Exceptions.ConflictException(
                "El usuario debe estar afiliado a una empresa antes de actualizarse.");

        var role = user.Role;
        if (request.RoleIdSpecified && request.RoleId.HasValue)
        {
            role = await userRepository.GetRoleByIdAsync(
                request.RoleId.Value,
                cancellationToken);
            if (role is null ||
                role.Name is not (RoleNames.User or RoleNames.Patient or RoleNames.Psychologist))
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "Solo se pueden asignar los roles USER, PATIENT o PSYCHOLOGIST desde este formulario.");
            }
        }

        if (request.BirthDateSpecified &&
            (!request.RoleIdSpecified ||
             !request.RoleId.HasValue ||
             role.Name != RoleNames.Patient))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                "La fecha de nacimiento solo puede enviarse al asignar el rol PATIENT.");
        }

        if (role.Name != RoleNames.Psychologist &&
            (request.SpecialtyId.HasValue ||
             !string.IsNullOrWhiteSpace(request.LicenseNumber)))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                "La especialidad y la licencia solo se envían al asignar el rol PSYCHOLOGIST.");
        }

        if (request.RoleIdSpecified &&
            request.RoleId.HasValue &&
            role.Name == RoleNames.Psychologist)
        {
            await AssignPsychologistProfileAsync(
                user,
                userTenantId,
                request.SpecialtyId,
                request.LicenseNumber,
                cancellationToken);
        }

        Patient? patientToCreate = null;
        if (request.RoleIdSpecified &&
            request.RoleId.HasValue &&
            role.Name == RoleNames.Patient)
        {
            var patient = await patientRepository.GetByUserIdAsync(
                user.UserId,
                userTenantId,
                cancellationToken);
            if (patient is null)
            {
                var birthDate = request.BirthDate
                    ?? throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                        "La fecha de nacimiento es obligatoria para crear el perfil de paciente.");
                if (birthDate > DateOnly.FromDateTime(DateTime.UtcNow))
                {
                    throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                        "La fecha de nacimiento no puede ser futura.");
                }

                patientToCreate = new Patient
                {
                    PatientId = Guid.NewGuid(),
                    UserId = user.UserId,
                    TenantId = userTenantId,
                    BirthDate = birthDate
                };
            }
        }

        if (request.EmailSpecified && request.Email is not null)
        {
            user.Email = request.Email;
        }

        if (request.FirstNameSpecified && request.FirstName is not null)
        {
            user.FirstName = request.FirstName;
        }

        if (request.LastNameSpecified && request.LastName is not null)
        {
            user.LastName = request.LastName;
        }

        if (request.PhoneNumberSpecified && request.PhoneNumber is not null)
        {
            if (user.Phone is null)
            {
                user.Phone = new PhoneNumber
                {
                    PhoneId = Guid.NewGuid(),
                    Number = request.PhoneNumber
                };
                user.PhoneId = user.Phone.PhoneId;
            }
            else
            {
                user.Phone.Number = request.PhoneNumber;
            }
        }

        if (request.RoleIdSpecified && request.RoleId.HasValue)
        {
            user.RoleId = role.RoleId;
            user.Role = role;
        }

        if (patientToCreate is not null)
        {
            await patientRepository.AddAsync(patientToCreate, cancellationToken);
        }

        if (request.ActiveSpecified && request.Active.HasValue)
        {
            user.Active = request.Active.Value;
        }

        return new UserResponseDto
        {
            UserId = user.UserId,
            TenantId = userTenantId,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Phone = user.Phone is null
                ? null
                : new PhoneNumberResponseDto
                {
                    PhoneId = user.Phone.PhoneId,
                    PhoneNumber = user.Phone.Number
                },
            Role = new RoleResponseDto
            {
                RoleId = role.RoleId,
                Name = role.Name
            }
        };
    }

    private async Task AssignPsychologistProfileAsync(
        User user,
        Guid tenantId,
        Guid? specialtyId,
        string? licenseNumber,
        CancellationToken cancellationToken)
    {
        if (specialtyId is not Guid selectedSpecialtyId ||
            selectedSpecialtyId == Guid.Empty)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                "Debes seleccionar una especialidad para el perfil profesional.");
        }

        var normalizedLicenseNumber = licenseNumber?.Trim();
        if (string.IsNullOrWhiteSpace(normalizedLicenseNumber) ||
            normalizedLicenseNumber.Length != 6)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                "El número de licencia debe contener exactamente 6 caracteres.");
        }

        var specialty = await specialtyRepository.GetByIdAsync(
                selectedSpecialtyId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                $"No se encontró la especialidad {selectedSpecialtyId}.");

        var psychologist =
            await psychologistRepository.GetByUserIdForTenantAssignmentAsync(
                user.UserId,
                cancellationToken);

        if ((psychologist is null ||
             psychologist.LicenseNumber != normalizedLicenseNumber) &&
            await psychologistRepository.ExistsByLicenseNumberAsync(
                normalizedLicenseNumber,
                cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.ConflictException(
                "El número de licencia ya está registrado.");
        }

        var tenant = await tenantRepository.GetByIdAsync(tenantId, cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                $"No se encontró la empresa {tenantId}.");
        if (!tenant.Active)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                "No se puede crear un perfil profesional en una empresa inactiva.");
        }

        if (psychologist is not null)
        {
            psychologist.TenantId = tenantId;
            psychologist.Tenant = tenant;
            psychologist.SpecialtyId = specialty.SpecialtyId;
            psychologist.LicenseNumber = normalizedLicenseNumber;
            return;
        }

        await psychologistRepository.AddWithUserAsync(
            new Psychologist
            {
                PsychologistId = Guid.NewGuid(),
                UserId = user.UserId,
                TenantId = tenantId,
                SpecialtyId = specialty.SpecialtyId,
                AdminId = currentUser.RoleName == RoleNames.Admin
                    ? currentUser.UserId
                    : null,
                LicenseNumber = normalizedLicenseNumber,
                User = user,
                Tenant = tenant,
                Specialty = specialty
            },
            cancellationToken);
    }
}
