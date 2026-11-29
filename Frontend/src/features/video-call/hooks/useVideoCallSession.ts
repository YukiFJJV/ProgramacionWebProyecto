import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/httpClient';
import { endVideoCall, getIceServers, getVideoCallContext } from '../services/videoCallApi';
import type {
  CallReadyToStartEvent,
  PeerLeftEvent,
  VideoCallContext,
  VideoCallStage,
  WaitingRoomStatusEvent,
} from '../types/videoCall.types';
import { useLocalMedia } from './useLocalMedia';
import { useVideoCallHub } from './useVideoCallHub';
import type { VideoCallHubHandlers } from './useVideoCallHub';
import { useWebRtcPeer } from './useWebRtcPeer';

export function useVideoCallSession(appointmentId: string | undefined) {
  const [context, setContext] = useState<VideoCallContext | null>(null);
  const [contextError, setContextError] = useState<unknown>(null);
  const [isLoadingContext, setIsLoadingContext] = useState(true);
  const [isJoined, setIsJoined] = useState(false);
  const [stage, setStage] = useState<VideoCallStage>('preview');
  const [waitingStatus, setWaitingStatus] =
    useState<WaitingRoomStatusEvent | null>(null);
  const [remoteParticipant, setRemoteParticipant] =
    useState<VideoCallContext['clientInfo'] | null>(null);
  const [callStartedAt, setCallStartedAt] = useState<number | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const media = useLocalMedia(context !== null);
  const hasEnteredWaitingRoomRef = useRef(false);
  const hubRef = useRef<ReturnType<typeof useVideoCallHub> | null>(null);
  const peerRef = useRef<ReturnType<typeof useWebRtcPeer> | null>(null);

  useEffect(() => {
    if (!appointmentId) {
      setContextError(new Error('No se encontró el identificador de la cita.'));
      setIsLoadingContext(false);
      return;
    }

    const controller = new AbortController();
    peerRef.current?.close();
    hasEnteredWaitingRoomRef.current = false;
    setIsJoined(false);
    setStage('preview');
    setWaitingStatus(null);
    setRemoteParticipant(null);
    setCallStartedAt(null);
    setSessionError(null);
    setContext(null);
    setContextError(null);
    setIsLoadingContext(true);

    getVideoCallContext(appointmentId, controller.signal)
      .then((response) => {
        setContext(response);
        setIsLoadingContext(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setContextError(error);
        setIsLoadingContext(false);
      });

    return () => controller.abort();
  }, [appointmentId]);

  const sendOffer = useCallback((sdp: string) => {
    const hub = hubRef.current;
    return hub
      ? hub.sendOffer(sdp)
      : Promise.reject(new Error('La conexión de señalización no está disponible.'));
  }, []);

  const sendAnswer = useCallback((sdp: string) => {
    const hub = hubRef.current;
    return hub
      ? hub.sendAnswer(sdp)
      : Promise.reject(new Error('La conexión de señalización no está disponible.'));
  }, []);

  const sendIceCandidate = useCallback(
    (
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
    ) => {
      const hub = hubRef.current;
      return hub
        ? hub.sendIceCandidate(candidate, sdpMid, sdpMLineIndex)
        : Promise.reject(
            new Error('La conexión de señalización no está disponible.'),
          );
    },
    [],
  );
  const reportPeerError = useCallback((message: string) => {
    setSessionError(message);
  }, []);

  const peer = useWebRtcPeer({
    appointmentId: appointmentId ?? '',
    iceServers: context?.iceServers ?? [],
    localStream: media.stream,
    audioEnabled: media.audioEnabled,
    videoEnabled: media.videoEnabled,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    onError: reportPeerError,
  });
  peerRef.current = peer;

  const handleWaitingRoomStatus = useCallback(
    (event: WaitingRoomStatusEvent) => {
      hasEnteredWaitingRoomRef.current = true;
      setWaitingStatus(event);
      setStage('waiting');
      setSessionError(null);
    },
    [],
  );

  const handleCallReadyToStart = useCallback(
    async (event: CallReadyToStartEvent) => {
      hasEnteredWaitingRoomRef.current = true;
      setRemoteParticipant(event.peer);
      setCallStartedAt((current) => current ?? Date.now());
      setStage('active');
      setSessionError(null);

      try {
        await peerRef.current?.start(event.shouldCreateOffer);
      } catch (error) {
        setStage('waiting');
        setSessionError(getErrorMessage(error));
      }
    },
    [],
  );

  const handleReceiveOffer = useCallback((sdp: string) => {
    void peerRef.current?.handleOffer(sdp).catch((error: unknown) => {
      setSessionError(getErrorMessage(error));
    });
  }, []);

  const handleReceiveAnswer = useCallback((sdp: string) => {
    void peerRef.current?.handleAnswer(sdp).catch((error: unknown) => {
      setSessionError(getErrorMessage(error));
    });
  }, []);

  const handleReceiveIceCandidate = useCallback(
    (
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
    ) => {
      void peerRef.current
        ?.handleIceCandidate(candidate, sdpMid, sdpMLineIndex)
        .catch((error: unknown) => {
          setSessionError(getErrorMessage(error));
        });
    },
    [],
  );

  const handlePeerLeft = useCallback((_event: PeerLeftEvent) => {
    peerRef.current?.close();
    setStage('peer-left');
    setSessionError(null);
  }, []);

  const handleHubError = useCallback((message: string) => {
    setSessionError(message);
  }, []);

  const handlers: VideoCallHubHandlers = {
    onWaitingRoomStatus: handleWaitingRoomStatus,
    onCallReadyToStart: handleCallReadyToStart,
    onReceiveOffer: handleReceiveOffer,
    onReceiveAnswer: handleReceiveAnswer,
    onReceiveIceCandidate: handleReceiveIceCandidate,
    onPeerLeft: handlePeerLeft,
    onError: handleHubError,
  };
  const hub = useVideoCallHub({
    appointmentId: appointmentId ?? '',
    enabled: isJoined,
    handlers,
  });
  hubRef.current = hub;

  const join = useCallback(() => {
    if (!context || media.isLoading) {
      return;
    }

    setSessionError(null);
    setStage('connecting');
    setIsJoined(true);
  }, [context, media.isLoading]);

  const retryConnection = useCallback(() => {
    setSessionError(null);
    setStage('connecting');
    void hub.retry();
  }, [hub]);

  const finish = useCallback(async () => {
    if (!appointmentId) {
      return false;
    }

    setStage('ending');
    peer.close();
    media.stop();

    try {
      await hub.leaveRoom();
    } catch (error) {
      setSessionError(
        `No se pudo notificar la salida de la sala. ${getErrorMessage(error)}`,
      );
    }

    if (!hasEnteredWaitingRoomRef.current) {
      setStage('ended');
      setIsJoined(false);
      return true;
    }

    try {
      await endVideoCall(appointmentId);
      setStage('ended');
      setIsJoined(false);
      return true;
    } catch (error) {
      setStage('ended');
      setSessionError(
        `La llamada terminó, pero no se pudo registrar el cierre en el servidor. ${getErrorMessage(error)}`,
      );
      setIsJoined(false);
      return false;
    }
  }, [appointmentId, hub, media, peer]);

  useEffect(() => {
    if (stage !== 'active' || !appointmentId) {
      return;
    }

    const intervalId = window.setInterval(() => {
      getIceServers(appointmentId)
        .then((response) => {
          setContext((current) =>
            current ? { ...current, iceServers: response.iceServers } : current,
          );
        })
        .catch((error: unknown) => {
          setSessionError(
            `No se pudieron renovar los servidores ICE. ${getErrorMessage(error)}`,
          );
        });
    }, 60 * 60 * 1000);

    return () => window.clearInterval(intervalId);
  }, [appointmentId, stage]);

  return {
    context,
    contextError,
    isLoadingContext,
    media,
    stage,
    waitingStatus,
    remoteParticipant,
    remoteStream: peer.remoteStream,
    remoteMediaState: peer.remoteMediaState,
    peerConnectionState: peer.connectionState,
    hubConnectionState: hub.connectionState,
    hubError: hub.error,
    sessionError,
    callStartedAt,
    join,
    retryConnection,
    finish,
  };
}

export function getVideoCallContextErrorStatus(error: unknown): number | undefined {
  return error instanceof ApiError ? error.status : undefined;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Inténtalo de nuevo.';
}
