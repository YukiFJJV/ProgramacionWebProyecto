using MediatR;
using PsyLink.Application.Common.Authorization;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tickets.Services.Queries;

[Authorize(RoleNames.User, RoleNames.Admin, RoleNames.SuperAdmin)]
public sealed record GetTicketQuery(Guid TicketId) : IRequest<TicketResponseDto>;
