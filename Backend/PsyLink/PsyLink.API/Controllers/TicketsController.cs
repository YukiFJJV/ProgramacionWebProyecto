using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PsyLink.API.Authorization;
using PsyLink.Application.Features.Tickets.DTOs;
using PsyLink.Application.Features.Tickets.Services.Commands;
using PsyLink.Application.Features.Tickets.Services.Queries;

namespace PsyLink.API.Controllers;

[ApiController]
[Route("tickets")]
public sealed class TicketsController(ISender mediator) : ControllerBase
{
    [HttpPost]
    [Authorize(Roles = Roles.User)]
    [EndpointSummary("Create a tenant approval ticket")]
    [EndpointDescription("Creates a review ticket for an inactive tenant requested by the authenticated USER.")]
    [ProducesResponseType<TicketResponseDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TicketResponseDto>> Create(
        [FromBody] CreateTicketRequestDto request,
        CancellationToken cancellationToken)
    {
        var ticket = await mediator.Send(
            new CreateTicketCommand(request),
            cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { ticketId = ticket.TicketId },
            ticket);
    }

    [HttpGet("{ticketId:guid}")]
    [Authorize(Roles = Roles.User + "," + Roles.Admin + "," + Roles.SuperAdmin)]
    [EndpointSummary("Get a ticket")]
    [EndpointDescription("Returns a ticket to its requester or an administrator.")]
    [ProducesResponseType<TicketResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TicketResponseDto>> GetById(
        Guid ticketId,
        CancellationToken cancellationToken)
    {
        var ticket = await mediator.Send(
            new GetTicketQuery(ticketId),
            cancellationToken);
        return Ok(ticket);
    }

    [HttpPatch("{ticketId:guid}/review")]
    [Authorize(Roles = Roles.Admin + "," + Roles.SuperAdmin)]
    [EndpointSummary("Review a tenant approval ticket")]
    [EndpointDescription("Approves, leaves in review, or denies a ticket and applies tenant activation or removal rules.")]
    [ProducesResponseType<TicketResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TicketResponseDto>> Review(
        Guid ticketId,
        [FromBody] ReviewTicketRequestDto request,
        CancellationToken cancellationToken)
    {
        var ticket = await mediator.Send(
            new ReviewTicketCommand(ticketId, request.Status, request.Details),
            cancellationToken);
        return Ok(ticket);
    }
}
