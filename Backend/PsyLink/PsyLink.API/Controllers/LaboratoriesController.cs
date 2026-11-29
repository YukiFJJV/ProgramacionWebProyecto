using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PsyLink.Application.Features.Laboratories.DTOs;
using PsyLink.Application.Features.Laboratories.Services.Commands;
using PsyLink.Application.Features.Medications.Services.Queries;
using PsyLink.API.Authorization;

namespace PsyLink.API.Controllers;

[ApiController]
[Authorize(Roles = Roles.Admin + "," + Roles.SuperAdmin)]
[Route("laboratories")]
public sealed class LaboratoriesController(ISender mediator) : ControllerBase
{
    [HttpGet]
    [EndpointSummary("List laboratories")]
    [EndpointDescription("Returns registered laboratories with their optional phone numbers.")]
    [ProducesResponseType<IReadOnlyList<LaboratoryResponseDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<IReadOnlyList<LaboratoryResponseDto>>> Get(
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new GetLaboratoriesQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    [EndpointSummary("Create a laboratory")]
    [EndpointDescription("Creates a laboratory and optionally associates an existing phone number.")]
    [ProducesResponseType<LaboratoryResponseDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LaboratoryResponseDto>> Create(
        [FromBody] CreateLaboratoryRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(new CreateLaboratoryCommand(request), cancellationToken);
        return CreatedAtAction(nameof(Get), null, result);
    }

    [HttpPut("{laboratoryId:guid}")]
    [EndpointSummary("Update a laboratory")]
    [EndpointDescription("Replaces the laboratory name and its optional phone association.")]
    [ProducesResponseType<LaboratoryResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LaboratoryResponseDto>> Update(
        Guid laboratoryId,
        [FromBody] UpdateLaboratoryRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await mediator.Send(
            new UpdateLaboratoryCommand(laboratoryId, request),
            cancellationToken);
        return Ok(result);
    }

    [HttpDelete("{laboratoryId:guid}")]
    [EndpointSummary("Delete a laboratory")]
    [EndpointDescription("Deletes a laboratory that is not associated with any medication.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(
        Guid laboratoryId,
        CancellationToken cancellationToken)
    {
        await mediator.Send(new DeleteLaboratoryCommand(laboratoryId), cancellationToken);
        return NoContent();
    }
}
