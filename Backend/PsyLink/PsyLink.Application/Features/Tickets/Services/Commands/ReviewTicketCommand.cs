using MediatR;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Common.Messaging;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Features.Tickets.Services.Commands;

[Authorize(RoleNames.Admin, RoleNames.SuperAdmin)]
public sealed record ReviewTicketCommand(
    Guid TicketId,
    TicketStatus? Status,
    string Details) : ICommand<TicketResponseDto>;
