export interface RtcLogContext {
  role: string;
  sessionId: string;
  attemptId: string;
}

const isRtcDebugEnabled = import.meta.env.VITE_RTC_DEBUG === 'true';
let logContext: RtcLogContext = {
  role: 'unknown',
  sessionId: 'uninitialized',
  attemptId: 'signal',
};

export function createRtcDiagnosticId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function setRtcLogContext(context: RtcLogContext): void {
  logContext = context;
}

export function logRtc(
  event: string,
  details: Record<string, unknown> = {},
  context: RtcLogContext = logContext,
): void {
  if (isRtcDebugEnabled) {
    const payload = sanitize({
      timestamp: new Date().toISOString(),
      ...context,
      event,
      ...details,
    });
    console.info(`[RTC] ${JSON.stringify(payload)}`);
  }
}

export function attachRtcDiagnostics(
  peer: RTCPeerConnection,
  forceRelay: boolean,
  getContext: () => RtcLogContext,
): () => void {
  if (!isRtcDebugEnabled) {
    return () => undefined;
  }

  const stateEvents = [
    'signalingstatechange',
    'iceconnectionstatechange',
    'icegatheringstatechange',
    'connectionstatechange',
  ] as const;
  const trackListeners: Array<{
    track: MediaStreamTrack;
    event: 'mute' | 'unmute';
    listener: EventListener;
  }> = [];
  let disposed = false;

  const log = (event: string, details: Record<string, unknown> = {}) =>
    logRtc(event, details, getContext());
  const logStates = () => {
    log('peer-state', {
      signalingState: peer.signalingState,
      iceConnectionState: peer.iceConnectionState,
      iceGatheringState: peer.iceGatheringState,
      connectionState: peer.connectionState,
    });
  };
  const onTrack = (event: RTCTrackEvent) => {
    log('track-received', {
      kind: event.track.kind,
      readyState: event.track.readyState,
      muted: event.track.muted,
      streamCount: event.streams.length,
    });

    for (const trackEvent of ['mute', 'unmute'] as const) {
      const listener: EventListener = () =>
        log(`track-${trackEvent}`, {
          kind: event.track.kind,
          readyState: event.track.readyState,
          muted: event.track.muted,
        });
      event.track.addEventListener(trackEvent, listener);
      trackListeners.push({ track: event.track, event: trackEvent, listener });
    }
  };
  const onIceCandidateError = (event: Event) => {
    const candidateError = event as RTCPeerConnectionIceErrorEvent;
    log('ice-candidate-error', {
      url: candidateError.url,
      errorCode: candidateError.errorCode,
      errorText: candidateError.errorText,
    });
  };

  log('peer-created', { iceTransportPolicy: forceRelay ? 'relay' : 'all' });
  logStates();
  for (const eventName of stateEvents) {
    peer.addEventListener(eventName, logStates);
  }
  peer.addEventListener('track', onTrack);
  peer.addEventListener('icecandidateerror', onIceCandidateError);

  const collectSample = async (sample: number) => {
    try {
      const report = await peer.getStats();
      if (disposed) {
        return;
      }

      const stats = Array.from(report.values());
      const selectedPairId = stats
        .filter((stat) => stat.type === 'transport')
        .map((stat) => readString(stat, 'selectedCandidatePairId'))
        .find((id): id is string => id !== undefined);
      const selectedPair =
        stats.find((stat) => stat.id === selectedPairId) ??
        stats.find(
          (stat) =>
            stat.type === 'candidate-pair' &&
            (readBoolean(stat, 'selected') ||
              (readBoolean(stat, 'nominated') &&
                readString(stat, 'state') === 'succeeded')),
        );
      const localCandidateId = selectedPair
        ? readString(selectedPair, 'localCandidateId')
        : undefined;
      const remoteCandidateId = selectedPair
        ? readString(selectedPair, 'remoteCandidateId')
        : undefined;
      const localCandidate = stats.find((stat) => stat.id === localCandidateId);
      const remoteCandidate = stats.find((stat) => stat.id === remoteCandidateId);

      log('stats-sample', {
        sample,
        selectedCandidatePair: selectedPair
          ? {
              state: readString(selectedPair, 'state'),
              localType: localCandidate
                ? readString(localCandidate, 'candidateType')
                : undefined,
              remoteType: remoteCandidate
                ? readString(remoteCandidate, 'candidateType')
                : undefined,
              protocol: localCandidate
                ? readString(localCandidate, 'protocol')
                : undefined,
              relayProtocol: localCandidate
                ? readString(localCandidate, 'relayProtocol')
                : undefined,
            }
          : null,
        rtp: stats
          .filter(
            (stat) =>
              stat.type === 'inbound-rtp' ||
              stat.type === 'outbound-rtp',
          )
          .map((stat) => ({
            direction: stat.type,
            media: readString(stat, 'kind') ?? readString(stat, 'mediaType'),
            bytes: readNumber(
              stat,
              stat.type === 'inbound-rtp' ? 'bytesReceived' : 'bytesSent',
            ),
            packets: readNumber(
              stat,
              stat.type === 'inbound-rtp' ? 'packetsReceived' : 'packetsSent',
            ),
            framesDecoded: readNumber(stat, 'framesDecoded'),
            totalAudioEnergy: readNumber(stat, 'totalAudioEnergy'),
          })),
      });
    } catch (error) {
      if (!disposed) {
        log('stats-sample-failed', {
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }
  };

  void collectSample(1);
  const sampleTimer = window.setTimeout(() => void collectSample(2), 4000);

  return () => {
    disposed = true;
    window.clearTimeout(sampleTimer);
    for (const eventName of stateEvents) {
      peer.removeEventListener(eventName, logStates);
    }
    peer.removeEventListener('track', onTrack);
    peer.removeEventListener('icecandidateerror', onIceCandidateError);
    for (const { track, event, listener } of trackListeners) {
      track.removeEventListener(event, listener);
    }
  };
}

function sanitize(value: unknown, key = ''): unknown {
  if (
    /token|credential|secret|password|authorization|^sdp$/i.test(key)
  ) {
    return '[redacted]';
  }

  if (typeof value === 'string') {
    if (key.toLowerCase() === 'url') {
      const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(value)?.[1];
      return scheme ? `${scheme.toLowerCase()}:[redacted]` : '[redacted-url]';
    }
    if (key.toLowerCase() === 'candidate') {
      return '[redacted]';
    }
    return value
      .replace(/\bBearer\s+\S+/gi, 'Bearer [redacted]')
      .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[ip]');
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitize(item));
  }

  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        sanitize(childValue, childKey),
      ]),
    );
  }

  return value;
}

function readString(stat: RTCStats, key: string): string | undefined {
  const value = (stat as unknown as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : undefined;
}

function readNumber(stat: RTCStats, key: string): number | undefined {
  const value = (stat as unknown as Record<string, unknown>)[key];
  return typeof value === 'number' ? value : undefined;
}

function readBoolean(stat: RTCStats, key: string): boolean {
  return (stat as unknown as Record<string, unknown>)[key] === true;
}
