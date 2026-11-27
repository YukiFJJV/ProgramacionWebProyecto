using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Application.Features.Tickets.Services.Commands;
using PsyLink.Application.Features.Tickets.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Features.Tickets.Services.Handlers.CreateTicket;

public sealed class CreateTicketHandler(
    ITicketRepository ticketRepository,
    ITenantRepository tenantRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<CreateTicketCommand, TicketResponseDto>
{
    public async Task<TicketResponseDto> Handle(
        CreateTicketCommand request,
        CancellationToken cancellationToken)
    {
        if (!currentUser.IsAuthenticated ||
            currentUser.RoleName != RoleNames.User ||
            currentUser.UserId == Guid.Empty)
        {
            throw new ForbiddenException("La operación requiere un usuario autenticado con rol USER.");
        }

        var tenant = await tenantRepository.GetByIdIgnoringQueryFiltersAsync(
                request.Request.TenantId,
                cancellationToken)
            ?? throw new NotFoundException(
                $"No se encontró el tenant {request.Request.TenantId}.");

        if (tenant.Active)
        {
            throw new ConflictException(
                "Solo se pueden solicitar tenants que estén pendientes de aprobación.");
        }

        var ticket = new Ticket
        {
            TicketId = Guid.NewGuid(),
            UserId = currentUser.UserId,
            TenantId = tenant.TenantId,
            CreatedAt = DateTimeOffset.UtcNow,
            Status = TicketStatus.EnRevision,
            Details = request.Request.Details.Trim()
        };

        await ticketRepository.AddAsync(ticket, cancellationToken);

        return TicketResponseMapper.ToResponse(ticket);
    }
}
