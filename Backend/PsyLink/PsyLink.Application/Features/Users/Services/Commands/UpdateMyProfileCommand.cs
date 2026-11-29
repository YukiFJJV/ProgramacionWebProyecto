using MediatR;
using PsyLink.Application.Features.Users.DTOs;

namespace PsyLink.Application.Features.Users.Services.Commands;

public sealed record UpdateMyProfileCommand(
    string? Email,
    bool EmailSpecified,
    string? FirstName,
    bool FirstNameSpecified,
    string? LastName,
    bool LastNameSpecified,
    DateOnly? BirthDate,
    bool BirthDateSpecified) : ICommand<MyProfileResponseDto>;
