using MediatR;
using PsyLink.Application.Features.Psychologists.DTOs;

namespace PsyLink.Application.Features.Psychologists.Services.Queries;

public sealed record GetCurrentPsychologistProfileQuery
    : IQuery<PsychologistDetailResponseDto>;
