using PsyLink.Application.Common.Messaging;
using PsyLink.Application.Features.Users.DTOs;

namespace PsyLink.Application.Features.Users.Services.Commands;

public sealed record AssignUserToTenantCommand(
    Guid UserId,
    Guid TenantId) : ICommand<UserResponseDto>;
