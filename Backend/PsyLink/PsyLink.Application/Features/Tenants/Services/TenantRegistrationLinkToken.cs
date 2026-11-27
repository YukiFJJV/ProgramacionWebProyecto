using System.Security.Cryptography;
using System.Text.RegularExpressions;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Interfaces;

namespace PsyLink.Application.Features.Tenants.Services;

public static class TenantRegistrationLinkToken
{
    public const string Pattern = @"^psylink\.[a-z0-9-]{1,53}[a-z0-9]{10}\.com$";
    private const string RandomCharacters = "abcdefghijklmnopqrstuvwxyz0123456789";
    private const int RandomLength = 10;

    public static string Generate(string tenantName)
    {
        var tenantSlug = Regex.Replace(
                tenantName.Trim().ToLowerInvariant(),
                "[^a-z0-9]+",
                "-")
            .Trim('-');

        if (string.IsNullOrEmpty(tenantSlug))
        {
            tenantSlug = "tenant";
        }

        tenantSlug = tenantSlug[..Math.Min(tenantSlug.Length, 53)];

        var randomSuffix = new char[RandomLength];
        for (var index = 0; index < randomSuffix.Length; index++)
        {
            randomSuffix[index] = RandomCharacters[
                RandomNumberGenerator.GetInt32(RandomCharacters.Length)];
        }

        return $"psylink.{tenantSlug}{new string(randomSuffix)}.com";
    }

    public static async Task<string> GenerateUniqueAsync(
        string tenantName,
        ITenantRepository tenantRepository,
        CancellationToken cancellationToken)
    {
        const int maxAttempts = 5;

        for (var attempt = 0; attempt < maxAttempts; attempt++)
        {
            var token = Generate(tenantName);
            if (!await tenantRepository.ExistsByLinkTokenAsync(token, cancellationToken))
            {
                return token;
            }
        }

        throw new ConflictException("No se pudo generar un enlace de registro único.");
    }
}
