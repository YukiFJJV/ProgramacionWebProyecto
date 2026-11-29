using MediatR;
using PsyLink.Application.Features.Users.DTOs;

namespace PsyLink.Application.Features.Users.Services.Commands;

public record UpdateUserCommand(
    Guid UserId,
    string? Email,
    bool EmailSpecified,
    string? FirstName,
    bool FirstNameSpecified,
    string? LastName,
    bool LastNameSpecified,
    string? PhoneNumber,
    bool PhoneNumberSpecified,
    Guid? RoleId,
    bool RoleIdSpecified,
    DateOnly? BirthDate,
    bool BirthDateSpecified,
    bool? Active,
    bool ActiveSpecified,
    Guid? SpecialtyId,
    string? LicenseNumber) : ICommand<UserResponseDto>;
