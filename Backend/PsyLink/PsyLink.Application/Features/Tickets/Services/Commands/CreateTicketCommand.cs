using MediatR;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Common.Messaging;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tickets.Services.Commands;

[Authorize(RoleNames.User)]
public sealed record CreateTicketCommand(CreateTicketRequestDto Request)
    : ICommand<TicketResponseDto>;
