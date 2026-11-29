using PsyLink.Application.Common.Messaging;
using PsyLink.Application.Features.Appointments.DTOs;

namespace PsyLink.Application.Features.Appointments.Services.Commands;

public sealed record ConfirmAppointmentCommand(Guid AppointmentId)
    : ICommand<AppointmentResponseDto>;
