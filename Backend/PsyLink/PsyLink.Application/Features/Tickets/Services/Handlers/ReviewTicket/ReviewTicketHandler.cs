using MediatR;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Application.Features.Tickets.Services.Commands;
using PsyLink.Application.Features.Tickets.Services;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Tickets;

namespace PsyLink.Application.Features.Tickets.Services.Handlers.ReviewTicket;

public sealed class ReviewTicketHandler(
    ITicketRepository ticketRepository,
    ITenantRepository tenantRepository,
    IUserRepository userRepository,
    ICurrentUserService currentUser)
    : IRequestHandler<ReviewTicketCommand, TicketResponseDto>
{
    public async Task<TicketResponseDto> Handle(
        ReviewTicketCommand request,
        CancellationToken cancellationToken)
    {
        if (!currentUser.IsAuthenticated ||
            currentUser.RoleName is not (RoleNames.Admin or RoleNames.SuperAdmin) ||
            currentUser.UserId == Guid.Empty)
        {
            throw new ForbiddenException(
                "La operación requiere un administrador autenticado.");
        }

        var ticket = await ticketRepository.GetByIdIgnoringQueryFiltersAsync(
                request.TicketId,
                cancellationToken)
            ?? throw new NotFoundException($"No se encontró el ticket {request.TicketId}.");

        if (ticket.Status != TicketStatus.EnRevision)
        {
            throw new ConflictException(
                "Solo se pueden resolver tickets que estén en revisión.");
        }

        if (request.Status is not TicketStatus status ||
            !Enum.IsDefined(status))
        {
            throw new BusinessRuleException(
                "El estado del ticket no es válido.");
        }

        var tenantId = ticket.TenantId
            ?? throw new ConflictException(
                "El ticket ya no está asociado a un tenant.");
        var tenant = ticket.Tenant
            ?? await tenantRepository.GetByIdIgnoringQueryFiltersAsync(
                tenantId,
                cancellationToken)
            ?? throw new NotFoundException($"No se encontró el tenant {tenantId}.");

        ticket.Status = status;
        ticket.Details = request.Details.Trim();
        ticket.AdminId = currentUser.UserId;

        switch (status)
        {
            case TicketStatus.EnRevision:
                ticket.ClosedAt = null;
                break;

            case TicketStatus.Aprobado:
                if (ticket.User.TenantId is Guid existingTenantId &&
                    existingTenantId != tenant.TenantId)
                {
                    throw new ConflictException(
                        "El usuario solicitante ya está asociado a otro tenant.");
                }

                tenant.Active = true;
                ticket.User.TenantId = tenant.TenantId;
                ticket.User.Tenant = tenant;
                ticket.User.IsOwner = true;
                ticket.ClosedAt = DateTimeOffset.UtcNow;
                break;

            case TicketStatus.Denegado:
                ticket.ClosedAt = DateTimeOffset.UtcNow;
                if (!tenant.Active)
                {
                    var users = await userRepository.GetByTenantIdIgnoringQueryFiltersAsync(
                        tenant.TenantId,
                        cancellationToken);

                    foreach (var user in users)
                    {
                        user.TenantId = null;
                        user.Tenant = null;
                        user.IsOwner = false;
                    }

                    ticket.User.TenantId = null;
                    ticket.User.Tenant = null;
                    ticket.User.IsOwner = false;
                    ticket.TenantId = null;
                    ticket.Tenant = null;
                    await tenantRepository.DeleteAsync(tenant, cancellationToken);
                }
                break;

            default:
                throw new BusinessRuleException(
                    "El estado del ticket no es válido.");
        }

        return TicketResponseMapper.ToResponse(ticket);
    }
}
