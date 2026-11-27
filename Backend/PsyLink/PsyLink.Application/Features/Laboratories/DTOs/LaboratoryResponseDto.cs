using PsyLink.Application.Features.Users.DTOs;

namespace PsyLink.Application.Features.Laboratories.DTOs;

/// <summary>Laboratory data returned by the API.</summary>
public sealed record LaboratoryResponseDto(
    Guid LaboratoryId,
    string Name,
    PhoneNumberResponseDto? Phone);
