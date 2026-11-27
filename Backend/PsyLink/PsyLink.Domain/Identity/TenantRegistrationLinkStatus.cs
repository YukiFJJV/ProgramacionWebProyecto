namespace PsyLink.Domain.Identity;

public enum TenantRegistrationLinkStatus
{
    Valid,
    InactiveTenant,
    MissingToken,
    MissingValidityPeriod,
    InvalidValidityPeriod,
    NotYetValid,
    Expired
}
