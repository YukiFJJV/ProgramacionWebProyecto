using PsyLink.Application.Common.Messaging;
using PsyLink.Application.Features.Laboratories.DTOs;

namespace PsyLink.Application.Features.Laboratories.Services.Commands;

public sealed record UpdateLaboratoryCommand(
    Guid LaboratoryId,
    UpdateLaboratoryRequestDto Laboratory) : ICommand<LaboratoryResponseDto>;
