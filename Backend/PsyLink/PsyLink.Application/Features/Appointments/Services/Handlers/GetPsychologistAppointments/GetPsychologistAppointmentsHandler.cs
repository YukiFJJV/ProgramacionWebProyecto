using MediatR;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services.Queries;
using PsyLink.Application.Features.Shared.DTOs;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Appointments.Services.Handlers.GetPsychologistAppointments;

public sealed class GetPsychologistAppointmentsHandler(
    IAppointmentRepository appointmentRepository,
    IPsychologistRepository psychologistRepository,
    IPatientRepository patientRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetPsychologistAppointmentsQuery, PageResponseDto<AppointmentResponseDto>>
{
    public async Task<PageResponseDto<AppointmentResponseDto>> Handle(
        GetPsychologistAppointmentsQuery request,
        CancellationToken cancellationToken)
    {
        var filter = request.Filter;
        var patientId = filter.PatientId;
        var psychologistId = filter.PsychologistId;
        Guid? tenantScope;

        if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            tenantScope = AdminTenantScope.Resolve(currentUser);
        }
        else if (currentUser.RoleName == RoleNames.Psychologist &&
                 currentUser.TenantId is Guid psychologistTenantId &&
                 psychologistTenantId != Guid.Empty)
        {
            tenantScope = psychologistTenantId;
            var psychologist = await psychologistRepository.GetByUserIdForTenantAsync(
                    currentUser.UserId,
                    psychologistTenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException("No se encontró el perfil de psicólogo autenticado.");
            psychologistId = psychologist.PsychologistId;
        }
        else if (currentUser.RoleName == RoleNames.Patient &&
                 currentUser.TenantId is Guid patientTenantId &&
                 patientTenantId != Guid.Empty)
        {
            tenantScope = patientTenantId;
            var patient = await patientRepository.GetByUserIdAsync(
                    currentUser.UserId,
                    patientTenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException("No se encontró el perfil de paciente autenticado.");
            patientId = patient.PatientId;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException("La operación requiere un administrador, paciente o psicólogo.");
        }

        var result = await appointmentRepository.GetByTenantWithPatientSearchAsync(
            tenantScope,
            filter.Search,
            patientId,
            psychologistId,
            filter.DateFrom,
            filter.DateTo,
            filter.TimeFrom,
            filter.TimeTo,
            currentUser.RoleName == RoleNames.Psychologist,
            filter.Page,
            filter.PageSize,
            filter.SortDirection.Equals("desc", StringComparison.OrdinalIgnoreCase),
            cancellationToken);

        var totalPages = (int)Math.Ceiling(result.TotalCount / (double)filter.PageSize);
        return new PageResponseDto<AppointmentResponseDto>(
            result.Items.Select(AppointmentDtoMapper.ToResponse).ToList(),
            filter.Page,
            filter.PageSize,
            result.TotalCount,
            totalPages,
            filter.Page > 1,
            filter.Page < totalPages);
    }
}
