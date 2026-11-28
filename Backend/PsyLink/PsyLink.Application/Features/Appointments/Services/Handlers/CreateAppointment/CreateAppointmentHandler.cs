using FluentValidation;
using MediatR;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services.Commands;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Appointments.Services.Handlers.CreateAppointment;

public sealed class CreateAppointmentHandler(
    IPsychologistRepository psychologistRepository,
    IPatientRepository patientRepository,
    IPatientRecordRepository patientRecordRepository,
    IWorkScheduleRepository workScheduleRepository,
    IAppointmentRepository appointmentRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<CreateAppointmentCommand, AppointmentResponseDto>
{
    public async Task<AppointmentResponseDto> Handle(
        CreateAppointmentCommand request,
        CancellationToken cancellationToken)
    {
        var tenantId = currentUser.TenantId;
        var isPatient = string.Equals(
            currentUser.RoleName,
            RoleNames.Patient,
            StringComparison.OrdinalIgnoreCase);
        var isPsychologist = string.Equals(
            currentUser.RoleName,
            RoleNames.Psychologist,
            StringComparison.OrdinalIgnoreCase);
        if (!currentUser.IsAuthenticated ||
            currentUser.UserId == Guid.Empty ||
            tenantId is null ||
            tenantId == Guid.Empty ||
            (!isPatient && !isPsychologist))
        {
            throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                "La programación requiere un paciente o psicólogo autenticado.");
        }

        var input = request.Appointment;
        if (input.EndsAt <= input.StartsAt)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("La hora final debe ser posterior a la hora inicial.");
        }

        Patient? patient;
        Psychologist psychologist;
        if (isPatient)
        {
            patient = await patientRepository.GetByUserIdAsync(
                    currentUser.UserId,
                    tenantId.Value,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    "No se encontró el perfil de paciente autenticado.");

            if (input.PatientId is Guid requestedPatientId &&
                requestedPatientId != patient.PatientId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "El paciente de la cita se obtiene de la sesión autenticada.");
            }

            if (input.PsychologistId is not Guid requestedPsychologistId ||
                requestedPsychologistId == Guid.Empty)
            {
                throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                    "El paciente debe especificar el psicólogo de la cita.");
            }

            psychologist = await psychologistRepository.GetByIdForTenantAsync(
                    requestedPsychologistId,
                    tenantId.Value,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    $"No se encontró el psicólogo {requestedPsychologistId}.");
        }
        else
        {
            psychologist = await psychologistRepository.GetByUserIdForTenantAsync(
                    currentUser.UserId,
                    tenantId.Value,
                    cancellationToken)
                ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                    "No se encontró el perfil de psicólogo autenticado.");

            if (input.PsychologistId is Guid requestedPsychologistId &&
                requestedPsychologistId != psychologist.PsychologistId)
            {
                throw new PsyLink.Application.Common.Exceptions.ForbiddenException(
                    "El psicólogo de la cita se obtiene de la sesión autenticada.");
            }

            patient = null;
            if (input.PatientId is Guid requestedPatientId)
            {
                patient = await patientRepository.GetByIdForTenantAsync(
                    requestedPatientId,
                    tenantId.Value,
                    cancellationToken)
                    ?? throw new PsyLink.Application.Common.Exceptions.NotFoundException(
                        $"No se encontró el paciente {requestedPatientId}.");

                var record = await patientRecordRepository.GetByPatientIdAsync(
                    patient.PatientId,
                    tenantId.Value,
                    cancellationToken);
                if (record?.RiskScore != RiskLevel.Urgent)
                {
                    throw new PsyLink.Application.Common.Exceptions.BusinessRuleException(
                        "El psicólogo solo puede programar directamente para pacientes con nivel de riesgo 3.");
                }
            }
        }

        if (psychologist.User?.Active != true)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("No se pueden programar citas con un psicólogo inactivo.");
        }

        if (patient is not null && patient.User?.Active != true)
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("No se puede programar una cita para un paciente inactivo.");
        }

        var schedules = await workScheduleRepository.GetByPsychologistAsync(
            psychologist.PsychologistId,
            tenantId.Value,
            cancellationToken);
        if (!schedules.Any(schedule =>
                schedule.Covers(input.DateAt.ToWeekDay(), input.StartsAt, input.EndsAt)))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("La cita debe estar dentro del horario laboral del psicólogo.");
        }

        if (await appointmentRepository.HasOverlapAsync(
                psychologist.PsychologistId,
                input.DateAt,
                input.StartsAt,
                input.EndsAt,
                cancellationToken: cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El horario seleccionado se traslapa con otra cita.");
        }

        var appointment = Appointment.Schedule(
            psychologist.PsychologistId,
            patient?.PatientId,
            tenantId.Value,
            input.DateAt,
            input.StartsAt,
            input.EndsAt);
        if (!await appointmentRepository.AddIfNoOverlapAsync(appointment, cancellationToken))
        {
            throw new PsyLink.Application.Common.Exceptions.BusinessRuleException("El horario seleccionado se traslapa con otra cita.");
        }

        return ToResponse(appointment, patient, psychologist);
    }

    internal static AppointmentResponseDto ToResponse(
        Appointment appointment,
        Patient? patient = null,
        Psychologist? psychologist = null) =>
        AppointmentDtoMapper.ToResponse(appointment, patient, psychologist);
}
