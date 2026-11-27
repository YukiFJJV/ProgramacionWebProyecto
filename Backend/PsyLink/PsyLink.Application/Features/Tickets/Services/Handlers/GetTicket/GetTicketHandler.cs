using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Application.Features.Tickets.Services.Queries;
using PsyLink.Application.Features.Tickets.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tickets.Services.Handlers.GetTicket;

public sealed class GetTicketHandler(
    ITicketRepository ticketRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<GetTicketQuery, TicketResponseDto>
{
    public async Task<TicketResponseDto> Handle(
        GetTicketQuery request,
        CancellationToken cancellationToken)
    {
        var ticket = await ticketRepository.GetByIdIgnoringQueryFiltersAsync(
                request.TicketId,
                cancellationToken)
            ?? throw new NotFoundException($"No se encontró el ticket {request.TicketId}.");

        if (currentUser.RoleName == RoleNames.User &&
            ticket.UserId != currentUser.UserId)
        {
            throw new NotFoundException($"No se encontró el ticket {request.TicketId}.");
        }

        return TicketResponseMapper.ToResponse(ticket);
    }
}
