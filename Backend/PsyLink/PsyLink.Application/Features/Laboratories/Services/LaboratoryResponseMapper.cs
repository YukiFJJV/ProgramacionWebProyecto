using PsyLink.Application.Features.Laboratories.DTOs;
using PsyLink.Application.Features.Users.DTOs;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Pharmacy;

namespace PsyLink.Application.Features.Laboratories.Services;

internal static class LaboratoryResponseMapper
{
    public static LaboratoryResponseDto ToResponse(
        Laboratory laboratory,
        PhoneNumber? phone) =>
        new(
            laboratory.LaboratoryId,
            laboratory.Name,
            phone is null
                ? null
                : new PhoneNumberResponseDto
                {
                    PhoneId = phone.PhoneId,
                    PhoneNumber = phone.Number
                });
}
