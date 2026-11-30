export function getRemoteIceUfrags(sdp) {
  return new Set(
    sdp
      .split(/\r?\n/)
      .filter((line) => line.startsWith('a=ice-ufrag:'))
      .map((line) => line.slice('a=ice-ufrag:'.length).trim())
      .filter(Boolean),
  );
}

export function getCandidateUsernameFragment(candidate) {
  if (candidate.usernameFragment) {
    return candidate.usernameFragment;
  }

  const match = /(?:^|\s)ufrag\s+([^\s]+)/.exec(candidate.candidate ?? '');
  return match?.[1] ?? null;
}

export function shouldQueueIceCandidate(
  candidate,
  remoteSdp,
  remoteDescriptionPending,
) {
  if (!remoteSdp || remoteDescriptionPending) {
    return true;
  }

  const usernameFragment = getCandidateUsernameFragment(candidate);
  return (
    usernameFragment !== null &&
    !getRemoteIceUfrags(remoteSdp).has(usernameFragment)
  );
}

export function partitionIceCandidatesForSdp(
  candidates,
  remoteSdp,
  previousRemoteSdp = '',
) {
  const remoteUfrags = getRemoteIceUfrags(remoteSdp);
  const previousRemoteUfrags = getRemoteIceUfrags(previousRemoteSdp);
  const ready = [];
  const deferred = [];
  const stale = [];

  for (const candidate of candidates) {
    const usernameFragment = getCandidateUsernameFragment(candidate);
    if (usernameFragment === null || remoteUfrags.has(usernameFragment)) {
      ready.push(candidate);
    } else if (previousRemoteUfrags.has(usernameFragment)) {
      stale.push(candidate);
    } else {
      deferred.push(candidate);
    }
  }

  return { ready, deferred, stale };
}
