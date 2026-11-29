using MediatR;
using PsyLink.Application.Features.VideoCalls.DTOs;

namespace PsyLink.Application.Features.VideoCalls.Services.Queries;

public sealed record GetVideoCallContextQuery(Guid AppointmentId)
    : IQuery<VideoCallContextResponseDto>;
