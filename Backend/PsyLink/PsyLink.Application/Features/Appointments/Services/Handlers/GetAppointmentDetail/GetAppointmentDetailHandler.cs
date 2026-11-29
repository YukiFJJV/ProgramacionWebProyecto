using MediatR;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services.Queries;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Appointments.Services.Handlers.GetAppointmentDetail;

public sealed class GetAppointmentDetailHandler(
    IAppointmentRepository appointmentRepository,
    IPatientRepository patientRepository,
    IPsychologistRepository psychologistRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetAppointmentDetailQuery, AppointmentDetailResponseDto>
{
    public async Task<AppointmentDetailResponseDto> Handle(
        GetAppointmentDetailQuery request,
        CancellationToken cancellationToken)
    {
        Guid? tenantScope;
        if (currentUser.RoleName is RoleNames.Admin or RoleNames.SuperAdmin)
        {
            tenantScope = AdminTenantScope.Resolve(currentUser);
        }
        else if (currentUser.RoleName is RoleNames.Psychologist or RoleNames.Patient &&
                 currentUser.TenantId is Guid userTenantId &&
                 userTenantId != Guid.Empty)
        {
            tenantScope = userTenantId;
        }
        else
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException("La operación requiere un administrador, paciente o psicólogo.");
        }

        var appointment = await appointmentRepository.GetByIdForTenantAsync(
                request.AppointmentId,
                tenantScope,
                cancellationToken)
            ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException($"No se encontró la cita {request.AppointmentId}.");
        var tenantId = appointment.TenantId;

        if (currentUser.RoleName == RoleNames.Psychologist)
        {
            var psychologist = await psychologistRepository.GetByUserIdForTenantAsync(
                    currentUser.UserId,
                    tenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException("No se encontró el perfil de psicólogo autenticado.");
            if (appointment.PsychologistId != psychologist.PsychologistId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException("El psicólogo solo puede consultar sus propias citas.");
            }
        }
        else if (currentUser.RoleName == RoleNames.Patient)
        {
            var patient = await patientRepository.GetByUserIdAsync(
                    currentUser.UserId,
                    tenantId,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException("No se encontró el perfil de paciente autenticado.");
            if (appointment.PatientId != patient.PatientId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException("El paciente solo puede consultar sus propias citas.");
            }
        }

        return AppointmentDtoMapper.ToDetail(appointment);
    }
}
