using FluentValidation;
using MediatR;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services.Commands;
using PsyLink.Application.Features.Specialties.DTOs;
using PsyLink.Application.Features.Users.Services.Handlers.CreateUser;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Psychologists.Services.Handlers.RegisterPsychologist;

public sealed class RegisterPsychologistHandler(
    IUserRepository userRepository,
    ITenantRepository tenantRepository,
    ISpecialtyRepository specialtyRepository,
    IPsychologistRepository psychologistRepository,
    IPasswordHasher passwordHasher,
    ICurrentUserService currentUser)
    : IRequestHandler<RegisterPsychologistCommand, PsychologistDetailResponseDto>
{
    public async Task<PsychologistDetailResponseDto> Handle(
        RegisterPsychologistCommand request,
        CancellationToken cancellationToken)
    {
        var userRequest = request.Psychologist.User;
        Guid tenantId;
        Guid? adminId;
        if (currentUser.RoleName == RoleNames.Admin)
        {
            tenantId = AdminTenantScope.Resolve(currentUser)
                ?? throw new PsyLink.Application.Common.Exceptions.ConflictException(
                    "El administrador autenticado no tiene una empresa asignada.");
            if (request.Psychologist.TenantId.HasValue &&
                request.Psychologist.TenantId.Value != tenantId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "El administrador solo puede registrar psicólogos en su empresa.");
            }

            adminId = currentUser.UserId;
        }
        else if (currentUser.RoleName == RoleNames.SuperAdmin)
        {
            _ = AdminTenantScope.Resolve(currentUser);
            tenantId = request.Psychologist.TenantId
                ?? throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "Debes seleccionar la empresa para el nuevo psicólogo.");
            adminId = null;
        }
        else
        {
            _ = AdminTenantScope.Resolve(currentUser);
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La operación requiere un administrador o Super-Admin.");
        }

        if (await userRepository.ExistsByEmailAsync(userRequest.Email, cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("Ya existe una cuenta con ese correo electrónico.");
        }

        if (await psychologistRepository.ExistsByLicenseNumberAsync(
                request.Psychologist.LicenseNumber,
                cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El número de licencia ya está registrado.");
        }

        var tenant = await tenantRepository.GetByIdAsync(tenantId, cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró la empresa {tenantId}.");
        if (!tenant.Active)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("No se pueden registrar psicólogos en una empresa inactiva.");
        }

        var specialty = await specialtyRepository.GetByIdAsync(
                request.Psychologist.SpecialtyId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                $"No se encontró la especialidad {request.Psychologist.SpecialtyId}.");
        var role = await userRepository.GetRoleByNameAsync(RoleNames.Psychologist, cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.ConflictException("No está configurado el rol PSYCHOLOGIST.");

        PhoneNumber? phone = null;
        if (!string.IsNullOrWhiteSpace(userRequest.PhoneNumber))
        {
            phone = new PhoneNumber
            {
                PhoneId = Guid.NewGuid(),
                Number = userRequest.PhoneNumber
            };
        }

        var user = new User
        {
            UserId = Guid.NewGuid(),
            TenantId = tenant.TenantId,
            PhoneId = phone?.PhoneId,
            Phone = phone,
            RoleId = role.RoleId,
            Role = role,
            FirstName = userRequest.FirstName,
            LastName = userRequest.LastName,
            Email = userRequest.Email,
            PasswordHash = passwordHasher.Hash(userRequest.Password),
            Active = true
        };
        var psychologist = new Psychologist
        {
            PsychologistId = Guid.NewGuid(),
            UserId = user.UserId,
            TenantId = tenant.TenantId,
            SpecialtyId = specialty.SpecialtyId,
            AdminId = adminId,
            LicenseNumber = request.Psychologist.LicenseNumber,
            User = user,
            Tenant = tenant,
            Specialty = specialty
        };

        await psychologistRepository.AddWithUserAsync(psychologist, cancellationToken);

        return new PsychologistDetailResponseDto
        {
            PsychologistId = psychologist.PsychologistId,
            User = PsyLink.Application.Features.Users.Shared.UserDtoMapper.ToResponse(user),
            Specialty = new SpecialtyResponseDto
            {
                SpecialtyId = specialty.SpecialtyId,
                SpecialtyName = specialty.SpecialtyName
            },
            LicenseNumber = psychologist.LicenseNumber
        };
    }

}
