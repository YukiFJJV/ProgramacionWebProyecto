using MediatR;
using PsyLink.Application.Common.Messaging;

namespace PsyLink.Application.Features.Laboratories.Services.Commands;

public sealed record DeleteLaboratoryCommand(Guid LaboratoryId) : ICommand<Unit>;
