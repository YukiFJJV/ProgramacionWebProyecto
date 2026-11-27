using FluentValidation;
using MediatR;
using PsyLink.Application.Features.Tenants.Services;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Services.Handlers.CreateUser;

public sealed class CreateUserHandler(
    IUserRepository userRepository,
    ITenantRepository tenantRepository,
    IPasswordHasher passwordHasher,
    ICurrentUserService currentUser,
    IRoleSettings roleSettings)
    : IRequestHandler<CreateUserCommand, UserResponseDto>
{
    public async Task<UserResponseDto> Handle(
        CreateUserCommand request,
        CancellationToken cancellationToken)
    {
        if (await userRepository.ExistsByEmailAsync(request.User.Email, cancellationToken))
        {
            throw new Common.Exceptions.BusinessRuleException("Ya existe una cuenta con ese correo electrónico.");
        }

        var isCompanyAdmin = currentUser.IsAuthenticated
            && currentUser.RoleName == RoleNames.Admin
            && currentUser.TenantId is not null;

        Tenant tenant;
        Role role;

        if (isCompanyAdmin)
        {
            var tenantId = currentUser.TenantId!.Value;
            tenant = await tenantRepository.GetByIdAsync(tenantId, cancellationToken)
                ?? throw new Common.Exceptions.NotFoundException($"No se encontró la empresa {tenantId}.");

            if (request.User.RoleId is null)
            {
                role = await userRepository.GetRoleByIdAsync(roleSettings.PatientRoleId, cancellationToken)
                    ?? throw new Common.Exceptions.BusinessRuleException("El rol PATIENT configurado no existe.");
            }
            else
            {
                role = await userRepository.GetRoleByIdAsync(request.User.RoleId.Value, cancellationToken)
                    ?? throw new Common.Exceptions.BusinessRuleException("Debe asignarse un rol válido distinto de SUPER_ADMIN.");

                if (role.Name == RoleNames.SuperAdmin)
                {
                    throw new Common.Exceptions.BusinessRuleException("Debe asignarse un rol válido distinto de SUPER_ADMIN.");
                }
            }
        }
        else
        {
            if (string.IsNullOrWhiteSpace(request.User.LinkToken))
            {
                throw new Common.Exceptions.BusinessRuleException(
                    "El token de registro de la empresa es obligatorio.");
            }

            tenant = await tenantRepository.GetByLinkTokenAsync(
                    request.User.LinkToken,
                    cancellationToken)
                ?? throw new Common.Exceptions.NotFoundException(
                    "No se encontró un enlace de registro con ese token.");

            var linkStatus = tenant.GetRegistrationLinkStatus(DateTimeOffset.UtcNow);
            if (linkStatus != TenantRegistrationLinkStatus.Valid)
            {
                throw new Common.Exceptions.BusinessRuleException(
                    TenantRegistrationLinkStatusMessages.GetMessage(linkStatus)
                    ?? "El enlace de registro no es válido.");
            }

            role = await userRepository.GetRoleByIdAsync(roleSettings.PatientRoleId, cancellationToken)
                ?? throw new Common.Exceptions.ConflictException(
                    "El rol PATIENT configurado no existe en la base de datos.");
        }

        if (!tenant.Active)
        {
            throw new Common.Exceptions.BusinessRuleException("No se pueden registrar usuarios en una empresa inactiva.");
        }

        var phoneNumbers = new List<string>();
        if (!string.IsNullOrWhiteSpace(request.User.PhoneNumber))
        {
            phoneNumbers.Add(request.User.PhoneNumber.Trim());
        }
        if (request.User.PhoneNumbers is not null)
        {
            phoneNumbers.AddRange(request.User.PhoneNumbers
                .Where(number => !string.IsNullOrWhiteSpace(number))
                .Select(number => number.Trim()));
        }

        var phones = phoneNumbers
            .Distinct(StringComparer.Ordinal)
            .Select(number => new PhoneNumber
            {
                PhoneId = Guid.NewGuid(),
                Number = number
            })
            .ToList();
        var primaryPhone = phones.FirstOrDefault();
        var user = new User
        {
            UserId = Guid.NewGuid(),
            TenantId = tenant.TenantId,
            Phones = phones,
            RoleId = role.RoleId,
            Role = role,
            FirstName = request.User.FirstName,
            LastName = request.User.LastName,
            Email = request.User.Email,
            PasswordHash = passwordHasher.Hash(request.User.Password),
            Active = true
        };

        await userRepository.AddAsync(user, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        if (primaryPhone is not null)
        {
            user.PhoneId = primaryPhone.PhoneId;
            user.Phone = primaryPhone;
        }

        return Shared.UserDtoMapper.ToResponse(user);
    }

}
