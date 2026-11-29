using PsyLink.Application.Features.VideoCalls.DTOs;

namespace PsyLink.Application.Interfaces;

public interface IIceServerProvider
{
    IReadOnlyList<IceServerResponseDto> GetIceServers(Guid userId);
}
