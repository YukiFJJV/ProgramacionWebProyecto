namespace PsyLink.Application.Features.VideoCalls.DTOs;

public sealed class IceServersResponseDto
{
    public IReadOnlyList<IceServerResponseDto> IceServers { get; set; } = [];
}
