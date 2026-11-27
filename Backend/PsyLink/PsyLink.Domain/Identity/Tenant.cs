namespace PsyLink.Domain.Identity;

/// <summary>Empresa cliente de la plataforma (multi-tenant).</summary>
public class Tenant
{
    public Guid TenantId { get; set; }
    public Guid? PhoneId { get; set; }

    /// <summary>Nombre comercial único (VARCHAR(100)).</summary>
    public string Name { get; set; } = string.Empty;

    public bool Active { get; set; }
    public string? Email { get; set; }
    public string? Rtn { get; set; }

    /// <summary>Token para afiliar usuarios a la empresa.</summary>
    public string? LinkToken { get; set; }

    public DateTimeOffset? LinkTokenValidFrom { get; set; }
    public DateTimeOffset? LinkTokenValidTo { get; set; }

    public PhoneNumber? Phone { get; set; }

    public TenantRegistrationLinkStatus GetRegistrationLinkStatus(DateTimeOffset now)
    {
        if (!Active)
        {
            return TenantRegistrationLinkStatus.InactiveTenant;
        }

        if (string.IsNullOrWhiteSpace(LinkToken))
        {
            return TenantRegistrationLinkStatus.MissingToken;
        }

        if (!LinkTokenValidFrom.HasValue || !LinkTokenValidTo.HasValue)
        {
            return TenantRegistrationLinkStatus.MissingValidityPeriod;
        }

        if (LinkTokenValidTo.Value <= LinkTokenValidFrom.Value)
        {
            return TenantRegistrationLinkStatus.InvalidValidityPeriod;
        }

        if (now < LinkTokenValidFrom.Value)
        {
            return TenantRegistrationLinkStatus.NotYetValid;
        }

        if (now > LinkTokenValidTo.Value)
        {
            return TenantRegistrationLinkStatus.Expired;
        }

        return TenantRegistrationLinkStatus.Valid;
    }
}
