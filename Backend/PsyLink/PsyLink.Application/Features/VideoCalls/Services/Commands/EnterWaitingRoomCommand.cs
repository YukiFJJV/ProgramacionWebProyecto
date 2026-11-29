using MediatR;
using PsyLink.Application.Features.VideoCalls.DTOs;

namespace PsyLink.Application.Features.VideoCalls.Services.Commands;

public sealed record EnterWaitingRoomCommand(Guid AppointmentId)
    : ICommand<WaitingRoomEntryResponseDto>;
