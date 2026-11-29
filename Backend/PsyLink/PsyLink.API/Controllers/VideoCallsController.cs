using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PsyLink.API.Authorization;
using PsyLink.Application.Features.VideoCalls.DTOs;
using PsyLink.Application.Features.VideoCalls.Services.Commands;
using PsyLink.Application.Features.VideoCalls.Services.Queries;

namespace PsyLink.API.Controllers;

[ApiController]
[Authorize(Roles = Roles.Patient + "," + Roles.Psychologist)]
[Route("appointments/{appointmentId:guid}/video-call")]
public sealed class VideoCallsController(ISender mediator) : ControllerBase
{
    [HttpGet("context")]
    [ProducesResponseType<VideoCallContextResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<VideoCallContextResponseDto>> GetContext(
        Guid appointmentId,
        CancellationToken cancellationToken)
    {
        var response = await mediator.Send(
            new GetVideoCallContextQuery(appointmentId),
            cancellationToken);
        return Ok(response);
    }

    [HttpGet("ice-servers")]
    [ProducesResponseType<IceServersResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IceServersResponseDto>> GetIceServers(
        Guid appointmentId,
        CancellationToken cancellationToken)
    {
        var response = await mediator.Send(
            new GetIceServersQuery(appointmentId),
            cancellationToken);
        return Ok(response);
    }

    [HttpPost("end")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> End(
        Guid appointmentId,
        CancellationToken cancellationToken)
    {
        await mediator.Send(
            new EndVideoCallCommand(appointmentId),
            cancellationToken);
        return NoContent();
    }
}
