using FluentValidation;
using MediatR;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Features.Users.Services.Handlers.GetUsers;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Services.Handlers.UpdateUser;

public sealed class UpdateUserHandler(
    IUserRepository userRepository,
    IPatientRepository patientRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<UpdateUserCommand, UserResponseDto>
{
    public async Task<UserResponseDto> Handle(
        UpdateUserCommand request,
        CancellationToken cancellationToken)
    {
        var tenantId = GetUsersHandler.EnsureCompanyAdmin(currentUser);
        var user = await userRepository.GetByIdForTenantForUpdateAsync(
            request.UserId,
            tenantId,
            cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el usuario {request.UserId}.");

        var role = user.Role;
        if (request.RoleIdSpecified && request.RoleId.HasValue)
        {
            role = await userRepository.GetRoleByIdAsync(
                request.RoleId.Value,
                cancellationToken);
            if (role is null || role.Name == RoleNames.SuperAdmin)
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "Debe asignarse un rol válido distinto de SUPER_ADMIN.");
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

        Patient? patientToCreate = null;
        if (request.RoleIdSpecified &&
            request.RoleId.HasValue &&
            role.Name == RoleNames.Patient)
        {
            var patient = await patientRepository.GetByUserIdAsync(
                user.UserId,
                tenantId,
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
                    TenantId = tenantId,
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
            TenantId = user.TenantId!.Value,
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
}
