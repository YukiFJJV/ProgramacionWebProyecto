import { useCallback, useEffect, useRef, useState } from 'react';
import type { RemoteMediaState } from '../types/videoCall.types';

interface UseWebRtcPeerOptions {
  appointmentId: string;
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
  ) => Promise<void>;
  onError: (message: string) => void;
}

interface UseWebRtcPeerResult {
  remoteStream: MediaStream | null;
  remoteMediaState: RemoteMediaState | null;
  connectionState: RTCPeerConnectionState | 'closed';
  start: (shouldCreateOffer: boolean) => Promise<void>;
  handleOffer: (sdp: string) => Promise<void>;
  handleAnswer: (sdp: string) => Promise<void>;
  handleIceCandidate: (
    candidate: string,
    sdpMid: string | null,
    sdpMLineIndex: number | null,
  ) => Promise<void>;
  close: () => void;
}

export function useWebRtcPeer({
  appointmentId,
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
  const dataChannelRef = useRef<RTCDataChannel | null>(null);
  const pendingIceCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const pendingOffersRef = useRef<string[]>([]);
  const pendingAnswersRef = useRef<string[]>([]);
  const isOffererRef = useRef(false);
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

  localMediaStateRef.current = { audioEnabled, videoEnabled };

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
    async (peer: RTCPeerConnection) => {
      const candidates = pendingIceCandidatesRef.current.splice(0);
      for (const candidate of candidates) {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      }
    },
    [],
  );

  const createPeerConnection = useCallback(() => {
    const peer = new RTCPeerConnection({ iceServers });
    const stream = localStream;
    const tracks = stream?.getTracks() ?? [];
    const audioTrack = tracks.some((track) => track.kind === 'audio');
    const videoTrack = tracks.some((track) => track.kind === 'video');

    if (stream) {
      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });
    }
    if (!audioTrack) {
      peer.addTransceiver('audio', { direction: 'recvonly' });
    }
    if (!videoTrack) {
      peer.addTransceiver('video', { direction: 'recvonly' });
    }

    peer.ontrack = (event) => {
      const streamFromEvent = event.streams[0];
      if (streamFromEvent) {
        remoteStreamRef.current = streamFromEvent;
        setRemoteStream(streamFromEvent);
        return;
      }

      const currentStream = remoteStreamRef.current ?? new MediaStream();
      if (!currentStream.getTracks().some((track) => track.id === event.track.id)) {
        currentStream.addTrack(event.track);
      }
      remoteStreamRef.current = currentStream;
      setRemoteStream(new MediaStream(currentStream.getTracks()));
    };

    peer.onicecandidate = (event) => {
      const candidate = event.candidate;
      if (candidate) {
        void sendIceCandidate(
          candidate.candidate,
          candidate.sdpMid,
          candidate.sdpMLineIndex,
        ).catch((error: unknown) => {
          console.error('No se pudo enviar un candidato ICE.', error);
        });
      }
    };

    peer.onconnectionstatechange = () => {
      setConnectionState(peer.connectionState);
    };
    peer.oniceconnectionstatechange = () => {
      if (
        peer.iceConnectionState !== 'failed' ||
        !isOffererRef.current
      ) {
        return;
      }

      void (async () => {
        peer.restartIce();
        const offer = await peer.createOffer({ iceRestart: true });
        await peer.setLocalDescription(offer);
        if (peer.localDescription?.sdp) {
          await sendOffer(peer.localDescription.sdp);
        }
      })().catch((error: unknown) => {
        onError(`No se pudo reiniciar la conexión WebRTC. ${getErrorMessage(error)}`);
      });
    };
    peer.ondatachannel = (event) => attachDataChannel(event.channel);

    peerRef.current = peer;
    setConnectionState(peer.connectionState);
    return peer;
  }, [
    appointmentId,
    attachDataChannel,
    iceServers,
    localStream,
    onError,
    sendIceCandidate,
  ]);

  const processOffer = useCallback(
    async (peer: RTCPeerConnection, sdp: string) => {
      await peer.setRemoteDescription({ type: 'offer', sdp });
      await flushPendingIceCandidates(peer);
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      if (peer.localDescription?.sdp) {
        await sendAnswer(peer.localDescription.sdp);
      }
    },
    [appointmentId, flushPendingIceCandidates, sendAnswer],
  );

  const start = useCallback(
    async (shouldCreateOffer: boolean) => {
      const peer = peerRef.current ?? createPeerConnection();
      isOffererRef.current = shouldCreateOffer;
      if (shouldCreateOffer && !dataChannelRef.current) {
        attachDataChannel(peer.createDataChannel('psylink-media-state'));
      }

      if (peer.signalingState !== 'stable' && peer.remoteDescription) {
        return;
      }

      const pendingOffers = pendingOffersRef.current.splice(0);
      if (pendingOffers.length > 0) {
        await processOffer(peer, pendingOffers[0]);
      } else if (shouldCreateOffer && !peer.localDescription) {
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        if (offer.sdp) {
          await sendOffer(offer.sdp);
        }
      }

      const pendingAnswers = pendingAnswersRef.current.splice(0);
      for (const sdp of pendingAnswers) {
        await peer.setRemoteDescription({ type: 'answer', sdp });
        await flushPendingIceCandidates(peer);
      }
    },
    [
      appointmentId,
      attachDataChannel,
      createPeerConnection,
      flushPendingIceCandidates,
      processOffer,
      sendOffer,
    ],
  );

  const handleOffer = useCallback(
    async (sdp: string) => {
      const peer = peerRef.current;
      if (!peer) {
        pendingOffersRef.current.push(sdp);
        return;
      }

      await processOffer(peer, sdp);
    },
    [processOffer],
  );

  const handleAnswer = useCallback(
    async (sdp: string) => {
      const peer = peerRef.current;
      if (!peer) {
        pendingAnswersRef.current.push(sdp);
        return;
      }

      await peer.setRemoteDescription({ type: 'answer', sdp });
      await flushPendingIceCandidates(peer);
    },
    [flushPendingIceCandidates],
  );

  const handleIceCandidate = useCallback(
    async (
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
    ) => {
      const iceCandidate: RTCIceCandidateInit = {
        candidate,
        sdpMid,
        sdpMLineIndex,
      };
      const peer = peerRef.current;
      if (!peer?.remoteDescription) {
        pendingIceCandidatesRef.current.push(iceCandidate);
        return;
      }

      await peer.addIceCandidate(new RTCIceCandidate(iceCandidate));
    },
    [],
  );

  const close = useCallback(() => {
    const channel = dataChannelRef.current;
    if (channel) {
      channel.onopen = null;
      channel.onmessage = null;
      channel.onclose = null;
      channel.close();
      dataChannelRef.current = null;
    }

    const peer = peerRef.current;
    if (peer) {
      peer.ontrack = null;
      peer.onicecandidate = null;
      peer.onconnectionstatechange = null;
      peer.oniceconnectionstatechange = null;
      peer.ondatachannel = null;
      peer.close();
      peerRef.current = null;
    }

    remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
    remoteStreamRef.current = null;
    pendingIceCandidatesRef.current = [];
    pendingOffersRef.current = [];
    pendingAnswersRef.current = [];
    isOffererRef.current = false;
    setRemoteStream(null);
    setRemoteMediaState(null);
    setConnectionState('closed');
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
    start,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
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

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Inténtalo de nuevo.';
}
