using MediatR;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Features.PatientRecords.Services;
using PsyLink.Application.Features.PatientRecords.Services.Queries;
using PsyLink.Application.Features.Shared.DTOs;
using PsyLink.Application.Interfaces;

namespace PsyLink.Application.Features.PatientRecords.Services.Handlers.SearchRecordAppointmentCandidates;

public sealed class SearchRecordAppointmentCandidatesHandler(
    IAppointmentRepository appointmentRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<
        SearchRecordAppointmentCandidatesQuery,
        PageResponseDto<RecordAppointmentCandidateDto>>
{
    public async Task<PageResponseDto<RecordAppointmentCandidateDto>> Handle(
        SearchRecordAppointmentCandidatesQuery request,
        CancellationToken cancellationToken)
    {
        var tenantId = PatientRecordAccess.RequirePsychologistTenant(currentUser);
        var (appointments, totalCount) =
            await appointmentRepository.SearchCompletedVideoCallAppointmentsAsync(
                tenantId,
                currentUser.UserId,
                request.PatientName,
                request.PatientEmail,
                request.DateAt,
                request.Page,
                request.PageSize,
                cancellationToken);

        var items = appointments.Select(appointment =>
        {
            var patient = appointment.Patient
                ?? throw new InvalidOperationException(
                    $"La cita {appointment.AppointmentId} no tiene un paciente asociado.");
            var user = patient.User
                ?? throw new InvalidOperationException(
                    $"El paciente {patient.PatientId} no tiene un usuario asociado.");

            return new RecordAppointmentCandidateDto(
                appointment.AppointmentId,
                patient.PatientId,
                $"{user.FirstName} {user.LastName}".Trim(),
                user.Email,
                appointment.DateAt,
                appointment.StartsAt,
                appointment.EndsAt);
        }).ToList();

        var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);
        return new PageResponseDto<RecordAppointmentCandidateDto>(
            items,
            request.Page,
            request.PageSize,
            totalCount,
            totalPages,
            request.Page > 1,
            request.Page < totalPages);
    }
}
