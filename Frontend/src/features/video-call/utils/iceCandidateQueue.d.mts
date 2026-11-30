export function getRemoteIceUfrags(sdp: string): Set<string>;

export function getCandidateUsernameFragment(
  candidate: RTCIceCandidateInit,
): string | null;

export function shouldQueueIceCandidate(
  candidate: RTCIceCandidateInit,
  remoteSdp: string | null,
  remoteDescriptionPending: boolean,
): boolean;

export function partitionIceCandidatesForSdp(
  candidates: RTCIceCandidateInit[],
  remoteSdp: string,
  previousRemoteSdp?: string,
): {
  ready: RTCIceCandidateInit[];
  deferred: RTCIceCandidateInit[];
  stale: RTCIceCandidateInit[];
};
