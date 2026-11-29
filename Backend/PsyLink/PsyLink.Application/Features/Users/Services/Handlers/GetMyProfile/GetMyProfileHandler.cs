using MediatR;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Application.Features.Users.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Users.Services.Handlers.GetMyProfile;

public sealed class GetMyProfileHandler(
    IUserRepository userRepository,
    IPatientRepository patientRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetMyProfileQuery, MyProfileResponseDto>
{
    public async Task<MyProfileResponseDto> Handle(
        GetMyProfileQuery request,
        CancellationToken cancellationToken)
    {
        EnsureSelfServiceRole();
        var user = await userRepository.GetByIdForSelfServiceAsync(
                currentUser.UserId,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                "No se encontró el perfil de la cuenta autenticada.");

        DateOnly? birthDate = null;
        if (currentUser.RoleName == RoleNames.Patient &&
            currentUser.TenantId is Guid tenantId)
        {
            var patient = await patientRepository.GetByUserIdAsync(
                user.UserId,
                tenantId,
                cancellationToken);
            birthDate = patient?.BirthDate;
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
