import { useCallback, useEffect, useRef, useState } from 'react';
import type { RemoteMediaState } from '../types/videoCall.types';
import {
  attachRtcDiagnostics,
  createRtcDiagnosticId,
  logRtc,
  type RtcLogContext,
} from '../services/rtcDiagnostics';
import { createIceRestartController } from '../utils/iceRestartController.mjs';
import {
  partitionIceCandidatesForSdp,
  shouldQueueIceCandidate,
} from '../utils/iceCandidateQueue.mjs';

interface UseWebRtcPeerOptions {
  role: string;
  sessionId: string;
  iceServers: RTCIceServer[];
  localStream: MediaStream | null;
  audioEnabled: boolean;
  videoEnabled: boolean;
  sendOffer: (sdp: string) => Promise<void>;
  sendAnswer: (sdp: string) => Promise<void>;
  sendIceCandidate: (
    candidate: string,
    sdpMid: string | null,
    sdpMLineIndex: number | null,
    usernameFragment: string | null,
  ) => Promise<void>;
  onError: (message: string) => void;
}

interface UseWebRtcPeerResult {
  remoteStream: MediaStream | null;
  remoteMediaState: RemoteMediaState | null;
  connectionState: RTCPeerConnectionState | 'closed';
  isIceRestartExhausted: boolean;
  start: (shouldCreateOffer: boolean) => Promise<void>;
  handleOffer: (sdp: string) => Promise<void>;
  handleAnswer: (sdp: string) => Promise<void>;
  handleIceCandidate: (
    candidate: string,
    sdpMid: string | null,
    sdpMLineIndex: number | null,
    usernameFragment: string | null,
  ) => Promise<void>;
  retryIce: () => void;
  close: () => void;
}

const maximumQueuedIceCandidates = 256;
const maximumQueuedOffers = 16;
const maximumQueuedAnswers = 16;

export function useWebRtcPeer({
  role,
  sessionId,
  iceServers,
  localStream,
  audioEnabled,
  videoEnabled,
  sendOffer,
  sendAnswer,
  sendIceCandidate,
  onError,
}: UseWebRtcPeerOptions): UseWebRtcPeerResult {
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const diagnosticsCleanupRef = useRef<(() => void) | null>(null);
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const pendingIceCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const pendingOffersRef = useRef<string[]>([]);
  const pendingAnswersRef = useRef<string[]>([]);
  const isOffererRef = useRef(false);
  const remoteDescriptionUpdatingRef = useRef(false);
  const negotiationQueueRef = useRef<Promise<void>>(Promise.resolve());
  const iceRestartControllerRef = useRef<
    ReturnType<typeof createIceRestartController> | null
  >(null);
  const restartSequenceRef = useRef(0);
  const diagnosticContextRef = useRef<RtcLogContext>({
    role,
    sessionId,
    attemptId: 'not-started',
  });
  const localMediaStateRef = useRef<RemoteMediaState>({
    audioEnabled,
    videoEnabled,
  });
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [remoteMediaState, setRemoteMediaState] =
    useState<RemoteMediaState | null>(null);
  const [connectionState, setConnectionState] =
    useState<RTCPeerConnectionState | 'closed'>('closed');
  const [isIceRestartExhausted, setIsIceRestartExhausted] = useState(false);

  diagnosticContextRef.current = {
    ...diagnosticContextRef.current,
    role,
    sessionId,
  };
  localMediaStateRef.current = { audioEnabled, videoEnabled };

  const enqueueNegotiation = useCallback((operation: () => Promise<void>) => {
    const result = negotiationQueueRef.current
      .catch(() => undefined)
      .then(operation);
    negotiationQueueRef.current = result.catch(() => undefined);
    return result;
  }, []);

  const enqueueIceCandidate = useCallback(
    (candidate: RTCIceCandidateInit) => {
      const queue = pendingIceCandidatesRef.current;
      if (queue.length >= maximumQueuedIceCandidates) {
        logRtc(
          'ice-candidate-queue-overflow',
          { dropped: 1 },
          diagnosticContextRef.current,
        );
        onError('Se alcanzó el límite de candidatos ICE pendientes.');
        return;
      }
      queue.push(candidate);
    },
    [onError],
  );

  const sendMediaState = useCallback(() => {
    const channel = dataChannelRef.current;
    if (channel?.readyState !== 'open') {
      return;
    }

    try {
      channel.send(JSON.stringify(localMediaStateRef.current));
    } catch (error) {
      console.error('No se pudo enviar el estado de audio y video.', error);
    }
  }, []);

  const attachDataChannel = useCallback(
    (channel: RTCDataChannel) => {
      dataChannelRef.current = channel;
      channel.onopen = sendMediaState;
      channel.onmessage = (event) => {
        if (typeof event.data !== 'string') {
          return;
        }

        try {
          const value: unknown = JSON.parse(event.data);
          if (isRemoteMediaState(value)) {
            setRemoteMediaState(value);
          }
        } catch {
          return;
        }
      };
      channel.onclose = () => setRemoteMediaState(null);
    },
    [sendMediaState],
  );

  const flushPendingIceCandidates = useCallback(
    async (
      peer: RTCPeerConnection,
      previousRemoteSdp = '',
    ) => {
      const remoteSdp = peer.remoteDescription?.sdp;
      if (!remoteSdp) {
        return;
      }

      const { ready, deferred, stale } = partitionIceCandidatesForSdp(
        pendingIceCandidatesRef.current,
        remoteSdp,
        previousRemoteSdp,
      );
      pendingIceCandidatesRef.current = deferred;
      if (stale.length > 0) {
        logRtc(
          'ice-stale-candidates-discarded',
          { count: stale.length },
          diagnosticContextRef.current,
        );
      }
      for (let index = 0; index < ready.length; index += 1) {
        try {
          await peer.addIceCandidate(new RTCIceCandidate(ready[index]));
        } catch (error) {
          pendingIceCandidatesRef.current = [
            ...ready.slice(index),
            ...pendingIceCandidatesRef.current,
          ];
          throw error;
        }
      }
    },
    [],
  );

  const applyRemoteDescription = useCallback(
    async (
      peer: RTCPeerConnection,
      description: RTCSessionDescriptionInit,
    ) => {
      const previousRemoteSdp = peer.remoteDescription?.sdp ?? '';
      remoteDescriptionUpdatingRef.current = true;
      try {
        await peer.setRemoteDescription(description);
      } finally {
        remoteDescriptionUpdatingRef.current = false;
      }
      await flushPendingIceCandidates(peer, previousRemoteSdp);
    },
    [flushPendingIceCandidates],
  );

  const createPeerConnection = useCallback(() => {
    const forceRelay = import.meta.env.VITE_RTC_FORCE_RELAY === 'true';
    const peer = new RTCPeerConnection({
      iceServers,
      iceTransportPolicy: forceRelay ? 'relay' : 'all',
    });
    diagnosticContextRef.current = {
      role,
      sessionId,
      attemptId: createRtcDiagnosticId('peer'),
    };

    const stream = localStream;
    for (const kind of ['audio', 'video'] as const) {
      const track = stream?.getTracks().find(
        (item) => item.kind === kind && item.readyState === 'live',
      );
      if (track && stream) {
        peer.addTrack(track, stream);
      } else {
        peer.addTransceiver(kind, { direction: 'sendrecv' });
      }
    }
    diagnosticsCleanupRef.current = attachRtcDiagnostics(
      peer,
      forceRelay,
      () => diagnosticContextRef.current,
    );

    peer.ontrack = (event) => {
      const receivedTracks = event.streams.flatMap((remote) => remote.getTracks());
      if (!receivedTracks.some((track) => track.id === event.track.id)) {
        receivedTracks.push(event.track);
      }
      const tracksById = new Map(
        [
          ...(remoteStreamRef.current?.getTracks() ?? []),
          ...receivedTracks,
        ].map((track) => [track.id, track]),
      );
      const nextStream = new MediaStream([...tracksById.values()]);
      remoteStreamRef.current = nextStream;
      setRemoteStream(nextStream);
    };

    peer.onicecandidate = (event) => {
      const candidate = event.candidate;
      if (candidate) {
        logRtc(
          'local-ice-candidate',
          {
            type: candidate.type,
            protocol: candidate.protocol,
            sdpMid: candidate.sdpMid,
            sdpMLineIndex: candidate.sdpMLineIndex,
            usernameFragment: candidate.usernameFragment,
          },
          diagnosticContextRef.current,
        );
        void sendIceCandidate(
          candidate.candidate,
          candidate.sdpMid,
          candidate.sdpMLineIndex,
          candidate.usernameFragment,
        ).catch((error: unknown) => {
          onError(
            `No se pudo enviar un candidato ICE. ${getErrorMessage(error)}`,
          );
        });
      }
    };

    peer.onconnectionstatechange = () => {
      setConnectionState(peer.connectionState);
      if (peer.connectionState === 'connected') {
        iceRestartControllerRef.current?.markConnected();
      }
    };
    peer.oniceconnectionstatechange = () => {
      if (
        peer.iceConnectionState === 'connected' ||
        peer.iceConnectionState === 'completed'
      ) {
        iceRestartControllerRef.current?.markConnected();
        return;
      }

      if (
        isOffererRef.current &&
        (peer.iceConnectionState === 'failed' ||
          peer.iceConnectionState === 'disconnected')
      ) {
        iceRestartControllerRef.current?.requestRetry();
      }
    };
    peer.onnegotiationneeded = () => {
      if (!isOffererRef.current) {
        return;
      }

      void enqueueNegotiation(async () => {
        if (
          peerRef.current !== peer ||
          !isPeerStable(peer) ||
          !isOffererRef.current
        ) {
          return;
        }

        const offer = await peer.createOffer();
        if (peerRef.current !== peer || !isPeerStable(peer)) {
          return;
        }
        await peer.setLocalDescription(offer);
        if (peerRef.current === peer && peer.localDescription?.sdp) {
          await sendOffer(peer.localDescription.sdp);
        }
      }).catch((error: unknown) => {
        onError(
          `No se pudo completar la renegociación WebRTC. ${getErrorMessage(error)}`,
        );
      });
    };
    peer.ondatachannel = (event) => attachDataChannel(event.channel);

    iceRestartControllerRef.current = createIceRestartController({
      onAttempt: (attempt) =>
        enqueueNegotiation(async () => {
          if (peerRef.current !== peer || isPeerClosed(peer)) {
            return;
          }
          if (peer.signalingState !== 'stable') {
            throw new Error('La negociación todavía no está estable.');
          }

          const attemptId = `ice-${++restartSequenceRef.current}`;
          diagnosticContextRef.current = {
            role,
            sessionId,
            attemptId,
          };
          logRtc(
            'ice-restart-started',
            {
              attempt,
              iceConnectionState: peer.iceConnectionState,
            },
            diagnosticContextRef.current,
          );
          peer.restartIce();
          const offer = await peer.createOffer({ iceRestart: true });
          if (peerRef.current !== peer || isPeerClosed(peer)) {
            return;
          }
          await peer.setLocalDescription(offer);
          if (
            peerRef.current === peer &&
            peer.localDescription?.sdp &&
            !isPeerClosed(peer)
          ) {
            await sendOffer(peer.localDescription.sdp);
          }
        }),
      onAttemptError: (error, attempt) => {
        logRtc(
          'ice-restart-failed',
          { attempt, message: getErrorMessage(error) },
          diagnosticContextRef.current,
        );
        onError(
          `No se pudo reiniciar la conexión WebRTC. ${getErrorMessage(error)}`,
        );
      },
      onExhausted: () => {
        setIsIceRestartExhausted(true);
        logRtc(
          'ice-restart-exhausted',
          { attempts: 3 },
          diagnosticContextRef.current,
        );
      },
      onRecovered: () => setIsIceRestartExhausted(false),
    });

    peerRef.current = peer;
    setConnectionState(peer.connectionState);
    return peer;
  }, [
    attachDataChannel,
    enqueueNegotiation,
    iceServers,
    localStream,
    onError,
    role,
    sendIceCandidate,
    sendOffer,
    sessionId,
  ]);

  const processOffer = useCallback(
    async (peer: RTCPeerConnection, sdp: string) => {
      if (peerRef.current !== peer || isPeerClosed(peer)) {
        return;
      }
      await applyRemoteDescription(peer, { type: 'offer', sdp });
      if (peerRef.current !== peer || isPeerClosed(peer)) {
        return;
      }

      const answer = await peer.createAnswer();
      if (peerRef.current !== peer || isPeerClosed(peer)) {
        return;
      }
      await peer.setLocalDescription(answer);
      if (peerRef.current === peer && peer.localDescription?.sdp) {
        await sendAnswer(peer.localDescription.sdp);
      }
    },
    [applyRemoteDescription, sendAnswer],
  );

  const start = useCallback(
    (shouldCreateOffer: boolean) =>
      enqueueNegotiation(async () => {
        const peer = peerRef.current ?? createPeerConnection();
        isOffererRef.current = shouldCreateOffer;
        if (shouldCreateOffer && !dataChannelRef.current) {
          attachDataChannel(peer.createDataChannel('psylink-media-state'));
        }

        if (peer.signalingState !== 'stable' && peer.remoteDescription) {
          return;
        }

        const hadPendingOffers = pendingOffersRef.current.length > 0;
        while (pendingOffersRef.current.length > 0) {
          const sdp = pendingOffersRef.current[0];
          await processOffer(peer, sdp);
          pendingOffersRef.current.shift();
        }
        if (
          !hadPendingOffers &&
          shouldCreateOffer &&
          !peer.localDescription &&
          peerRef.current === peer
        ) {
          const offer = await peer.createOffer();
          if (peerRef.current !== peer || isPeerClosed(peer)) {
            return;
          }
          await peer.setLocalDescription(offer);
          if (peerRef.current === peer && offer.sdp) {
            await sendOffer(offer.sdp);
          }
        }

        while (pendingAnswersRef.current.length > 0) {
          const sdp = pendingAnswersRef.current[0];
          await applyRemoteDescription(peer, { type: 'answer', sdp });
          pendingAnswersRef.current.shift();
        }
      }),
    [
      applyRemoteDescription,
      attachDataChannel,
      createPeerConnection,
      enqueueNegotiation,
      processOffer,
      sendOffer,
    ],
  );

  const handleOffer = useCallback(
    (sdp: string) => {
      const peer = peerRef.current;
      if (!peer) {
        if (pendingOffersRef.current.length >= maximumQueuedOffers) {
          return Promise.reject(
            new Error('Se alcanzó el límite de ofertas pendientes.'),
          );
        }
        pendingOffersRef.current.push(sdp);
        return Promise.resolve();
      }

      return enqueueNegotiation(() => processOffer(peer, sdp));
    },
    [enqueueNegotiation, processOffer],
  );

  const handleAnswer = useCallback(
    (sdp: string) => {
      const peer = peerRef.current;
      if (!peer) {
        if (pendingAnswersRef.current.length >= maximumQueuedAnswers) {
          return Promise.reject(
            new Error('Se alcanzó el límite de respuestas pendientes.'),
          );
        }
        pendingAnswersRef.current.push(sdp);
        return Promise.resolve();
      }

      return enqueueNegotiation(async () => {
        if (peerRef.current === peer && !isPeerClosed(peer)) {
          await applyRemoteDescription(peer, { type: 'answer', sdp });
        }
      });
    },
    [applyRemoteDescription, enqueueNegotiation],
  );

  const handleIceCandidate = useCallback(
    async (
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
      usernameFragment: string | null,
    ) => {
      const iceCandidate: RTCIceCandidateInit = {
        candidate,
        sdpMid,
        sdpMLineIndex,
        usernameFragment: usernameFragment ?? undefined,
      };
      const peer = peerRef.current;
      if (
        !peer?.remoteDescription?.sdp ||
        shouldQueueIceCandidate(
          iceCandidate,
          peer.remoteDescription.sdp,
          remoteDescriptionUpdatingRef.current,
        )
      ) {
        enqueueIceCandidate(iceCandidate);
        return;
      }

      await peer.addIceCandidate(new RTCIceCandidate(iceCandidate));
    },
    [enqueueIceCandidate],
  );

  const retryIce = useCallback(() => {
    if (isOffererRef.current) {
      iceRestartControllerRef.current?.retryNow();
    }
  }, []);

  const close = useCallback(() => {
    const channel = dataChannelRef.current;
    if (channel) {
      channel.onopen = null;
      channel.onmessage = null;
      channel.onclose = null;
      channel.close();
      dataChannelRef.current = null;
    }

    iceRestartControllerRef.current?.cancel();
    iceRestartControllerRef.current = null;

    const peer = peerRef.current;
    if (peer) {
      peer.ontrack = null;
      peer.onicecandidate = null;
      peer.onconnectionstatechange = null;
      peer.oniceconnectionstatechange = null;
      peer.onnegotiationneeded = null;
      peer.ondatachannel = null;
      peer.close();
      peerRef.current = null;
    }
    diagnosticsCleanupRef.current?.();
    diagnosticsCleanupRef.current = null;

    remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
    remoteStreamRef.current = null;
    pendingIceCandidatesRef.current = [];
    pendingOffersRef.current = [];
    pendingAnswersRef.current = [];
    isOffererRef.current = false;
    setRemoteStream(null);
    setRemoteMediaState(null);
    setConnectionState('closed');
    setIsIceRestartExhausted(false);
  }, []);

  useEffect(() => {
    sendMediaState();
  }, [audioEnabled, sendMediaState, videoEnabled]);

  useEffect(() => {
    const peer = peerRef.current;
    if (!peer) {
      return;
    }

    try {
      peer.setConfiguration({ iceServers });
    } catch (error) {
      onError(
        `No se pudo actualizar la configuración ICE. ${getErrorMessage(error)}`,
      );
    }
  }, [iceServers, onError]);

  useEffect(() => {
    const peer = peerRef.current;
    if (!peer || peer.signalingState === 'closed') {
      return;
    }
    const peerConnection = peer;

    async function synchronizeLocalTracks() {
      for (const kind of ['audio', 'video'] as const) {
        const nextTrack =
          localStream?.getTracks().find((track) => track.kind === kind) ?? null;
        const sender = peerConnection
          .getSenders()
          .find((item) => item.track?.kind === kind);

        if (sender) {
          if (sender.track?.id !== nextTrack?.id) {
            await sender.replaceTrack(nextTrack);
          }
          continue;
        }

        const receiveTransceiver = peerConnection
          .getTransceivers()
          .find(
            (item) =>
              item.receiver.track.kind === kind &&
              item.sender.track === null,
          );
        if (nextTrack && receiveTransceiver) {
          await receiveTransceiver.sender.replaceTrack(nextTrack);
          receiveTransceiver.direction = 'sendrecv';
        } else if (nextTrack && localStream) {
          peerConnection.addTrack(nextTrack, localStream);
        }
      }
    }

    void synchronizeLocalTracks().catch((error: unknown) => {
      onError(
        `No se pudieron sincronizar las pistas locales. ${getErrorMessage(error)}`,
      );
    });
  }, [localStream, onError]);

  useEffect(() => close, [close]);

  return {
    remoteStream,
    remoteMediaState,
    connectionState,
    isIceRestartExhausted,
    start,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    retryIce,
    close,
  };
}

function isRemoteMediaState(value: unknown): value is RemoteMediaState {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Record<string, unknown>).audioEnabled === 'boolean' &&
    typeof (value as Record<string, unknown>).videoEnabled === 'boolean'
  );
}

function isPeerClosed(peer: RTCPeerConnection): boolean {
  return peer.signalingState === 'closed';
}

function isPeerStable(peer: RTCPeerConnection): boolean {
  return peer.signalingState === 'stable';
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Inténtalo de nuevo.';
}
