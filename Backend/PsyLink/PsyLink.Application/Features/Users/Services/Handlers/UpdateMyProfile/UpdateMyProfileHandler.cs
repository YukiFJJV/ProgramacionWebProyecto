using MediatR;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Services.Handlers.UpdateMyProfile;

public sealed class UpdateMyProfileHandler(
    IUserRepository userRepository,
    IPatientRepository patientRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<UpdateMyProfileCommand, MyProfileResponseDto>
{
    public async Task<MyProfileResponseDto> Handle(
        UpdateMyProfileCommand request,
        CancellationToken cancellationToken)
    {
        EnsureSelfServiceRole();
        Patient? patientToUpdate = null;
        if (request.BirthDateSpecified)
        {
            if (currentUser.RoleName != RoleNames.Patient)
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "La fecha de nacimiento solo puede modificarse desde un perfil de paciente.");
            }

            var requestedBirthDate = request.BirthDate
                ?? throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "La fecha de nacimiento no puede estar vacía.");
            if (requestedBirthDate > DateOnly.FromDateTime(DateTime.UtcNow))
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "La fecha de nacimiento no puede ser futura.");
            }

            if (currentUser.TenantId is not Guid profileTenantId)
            {
                throw new PsyLink.Application.Common.Exceptions.ConflictException(
                    "El perfil de paciente debe estar afiliado a una empresa.");
            }

            patientToUpdate = await patientRepository
                .GetByUserIdForSelfServiceForUpdateAsync(
                    currentUser.UserId,
                    profileTenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    "No se encontró un perfil de paciente. Regístralo antes de cambiar la fecha de nacimiento.");
        }

        var user = await userRepository.GetByIdForSelfServiceForUpdateAsync(
                currentUser.UserId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                "No se encontró el perfil de la cuenta autenticada.");

        if (request.EmailSpecified && request.Email is not null)
        {
            var email = request.Email.Trim();
            if (await userRepository.ExistsByEmailForSelfServiceAsync(
                    email,
                    user.UserId,
                    cancellationToken))
            {
                throw new PsyLink.Application.Common.Exceptions.ConflictException(
                    "Ya existe una cuenta con ese correo electrónico.");
            }

            user.Email = email;
        }

        if (request.FirstNameSpecified && request.FirstName is not null)
        {
            var firstName = request.FirstName.Trim();
            if (string.IsNullOrWhiteSpace(firstName))
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "El nombre no puede estar vacío.");
            }

            user.FirstName = firstName;
        }

        if (request.LastNameSpecified && request.LastName is not null)
        {
            var lastName = request.LastName.Trim();
            if (string.IsNullOrWhiteSpace(lastName))
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "El apellido no puede estar vacío.");
            }

            user.LastName = lastName;
        }

        DateOnly? birthDate = null;
        if (currentUser.RoleName == RoleNames.Patient &&
            currentUser.TenantId is Guid tenantId)
        {
            if (request.BirthDateSpecified)
            {
                var requestedBirthDate = request.BirthDate
                    ?? throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                        "La fecha de nacimiento no puede estar vacía.");

                var patient = patientToUpdate
                    ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                        "No se encontró un perfil de paciente.");
                patient.BirthDate = requestedBirthDate;
                birthDate = requestedBirthDate;
            }
            else
            {
                birthDate = (await patientRepository.GetByUserIdAsync(
                    user.UserId,
                    tenantId,
                    cancellationToken))?.BirthDate;
            }
        }
        return new MyProfileResponseDto
        {
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            BirthDate = birthDate
        };
    }

    private void EnsureSelfServiceRole()
    {
        if (!currentUser.IsAuthenticated ||
            currentUser.RoleName is not (RoleNames.User or RoleNames.Patient))
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La edición de perfil solo está disponible para usuarios y pacientes autenticados.");
        }
    }
}
