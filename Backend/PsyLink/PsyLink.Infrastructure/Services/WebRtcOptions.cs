namespace PsyLink.Infrastructure.Services;

public sealed class WebRtcOptions
{
    public const string SectionName = "WebRtc";

    public string[] StunUrls { get; set; } =
    [
        "stun:stun.l.google.com:19302",
        "stun:stun1.l.google.com:19302"
    ];

    public string[] TurnUrls { get; set; } = [];
    public string TurnStaticSecret { get; set; } = string.Empty;
    public int CredentialTtlSeconds { get; set; } = 7200;
    public int EarlyJoinMinutes { get; set; } = 15;
    public string TimeZoneId { get; set; } = "America/Tegucigalpa";
}
