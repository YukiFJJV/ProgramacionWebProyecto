using Microsoft.Extensions.Options;

namespace PsyLink.Infrastructure.Services;

public sealed class WebRtcOptionsValidator : IValidateOptions<WebRtcOptions>
{
    public ValidateOptionsResult Validate(string? name, WebRtcOptions options)
    {
        if (options.CredentialTtlSeconds <= 0)
        {
            return ValidateOptionsResult.Fail(
                "WebRtc:CredentialTtlSeconds debe ser mayor que cero.");
        }

        if (options.EarlyJoinMinutes < 0)
        {
            return ValidateOptionsResult.Fail(
                "WebRtc:EarlyJoinMinutes no puede ser negativo.");
        }

        if (string.IsNullOrWhiteSpace(options.TimeZoneId))
        {
            return ValidateOptionsResult.Fail(
                "WebRtc:TimeZoneId es obligatorio.");
        }

        try
        {
            _ = TimeZoneInfo.FindSystemTimeZoneById(options.TimeZoneId);
        }
        catch (TimeZoneNotFoundException)
        {
            return ValidateOptionsResult.Fail(
                $"La zona horaria configurada '{options.TimeZoneId}' no está disponible.");
        }
        catch (InvalidTimeZoneException)
        {
            return ValidateOptionsResult.Fail(
                $"La zona horaria configurada '{options.TimeZoneId}' no es válida.");
        }

        if (options.TurnUrls.Any(string.IsNullOrWhiteSpace))
        {
            return ValidateOptionsResult.Fail(
                "WebRtc:TurnUrls no puede incluir valores vacíos.");
        }

        if (options.TurnUrls.Length > 0 &&
            string.IsNullOrWhiteSpace(options.TurnStaticSecret))
        {
            return ValidateOptionsResult.Fail(
                "WebRtc:TurnStaticSecret es obligatorio cuando se configura TURN.");
        }

        return ValidateOptionsResult.Success;
    }
}
