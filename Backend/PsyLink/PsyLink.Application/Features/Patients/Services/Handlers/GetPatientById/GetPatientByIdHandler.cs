using MediatR;
using PsyLink.Application.Features.Patients.DTOs;
using PsyLink.Application.Features.Patients.Services.Handlers.GetPatients;
using PsyLink.Application.Features.Diagnoses.Services.Queries;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Patients.Services.Handlers.GetPatientById;

public sealed class GetPatientByIdHandler(
    IPatientRepository patientRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetPatientByIdQuery, PatientResponseDto>
{
    public async Task<PatientResponseDto> Handle(
        GetPatientByIdQuery request,
        CancellationToken cancellationToken)
    {
        var patient = currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin
            ? await patientRepository.GetByIdForTenantAsync(
                request.PatientId,
                AdminTenantScope.Resolve(currentUser),
                cancellationToken)
            : currentUser.RoleName == RoleNames.Psychologist
                ? await GetForPsychologistAsync(request.PatientId, cancellationToken)
                : throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "La operación requiere un administrador de empresa, Super-Admin o psicólogo autenticado.");

        if (patient is null)
        {
            throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró el paciente {request.PatientId}.");
        }

        return GetPatientsHandler.ToResponse(patient);
    }

    private async Task<PsyLink.Domain.Clinical.Patient?> GetForPsychologistAsync(
        Guid patientId,
        CancellationToken cancellationToken)
    {
        var scope = PatientAccess.EnsurePsychologist(currentUser);
        return await patientRepository.GetByIdForPsychologistAsync(
            patientId,
            scope.TenantId,
            scope.UserId,
            cancellationToken);
    }
}
