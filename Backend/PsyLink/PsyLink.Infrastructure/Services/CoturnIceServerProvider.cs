using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using PsyLink.Application.Features.VideoCalls.DTOs;
using PsyLink.Application.Interfaces;

namespace PsyLink.Infrastructure.Services;

public sealed class CoturnIceServerProvider(
    IOptions<WebRtcOptions> options,
    TimeProvider timeProvider)
    : IIceServerProvider
{
    public IReadOnlyList<IceServerResponseDto> GetIceServers(Guid userId)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("El usuario es obligatorio.", nameof(userId));
        }

        var settings = options.Value;
        var servers = settings.StunUrls
            .Select(url => new IceServerResponseDto
            {
                Urls = [url]
            })
            .ToList();

        if (settings.TurnUrls.Length == 0)
        {
            return servers;
        }

        var expiry = timeProvider.GetUtcNow()
            .AddSeconds(settings.CredentialTtlSeconds)
            .ToUnixTimeSeconds();
        var username = $"{expiry}:{userId}";
        var credential = Convert.ToBase64String(
            HMACSHA1.HashData(
                Encoding.UTF8.GetBytes(settings.TurnStaticSecret),
                Encoding.UTF8.GetBytes(username)));

        servers.Add(new IceServerResponseDto
        {
            Urls = settings.TurnUrls,
            Username = username,
            Credential = credential
        });

        return servers;
    }
}
