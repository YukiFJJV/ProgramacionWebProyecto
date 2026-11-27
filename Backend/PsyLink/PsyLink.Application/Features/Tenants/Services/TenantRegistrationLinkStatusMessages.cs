using PsyLink.Domain.Identity;

namespace PsyLink.Application.Features.Tenants.Services;

public static class TenantRegistrationLinkStatusMessages
{
    public static string? GetMessage(TenantRegistrationLinkStatus status) => status switch
    {
        TenantRegistrationLinkStatus.Valid => null,
        TenantRegistrationLinkStatus.InactiveTenant => "La empresa asociada al enlace está inactiva.",
        TenantRegistrationLinkStatus.MissingToken => "El enlace de registro no está configurado.",
        TenantRegistrationLinkStatus.MissingValidityPeriod => "El enlace no tiene un periodo de vigencia configurado.",
        TenantRegistrationLinkStatus.InvalidValidityPeriod => "El periodo de vigencia del enlace no es válido.",
        TenantRegistrationLinkStatus.NotYetValid => "El enlace todavía no está vigente.",
        TenantRegistrationLinkStatus.Expired => "El enlace de registro ha expirado.",
        _ => "El enlace de registro no es válido."
    };
}
