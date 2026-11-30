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
import {
  createRtcDiagnosticId,
  logRtc,
  setRtcLogContext,
} from '../services/rtcDiagnostics';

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
  const diagnosticSessionIdRef = useRef(createRtcDiagnosticId('session'));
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
    diagnosticSessionIdRef.current = createRtcDiagnosticId('session');
    setRtcLogContext({
      role: 'unknown',
      sessionId: diagnosticSessionIdRef.current,
      attemptId: 'signal',
    });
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
        setRtcLogContext({
          role: response.currentUserRole,
          sessionId: diagnosticSessionIdRef.current,
          attemptId: 'signal',
        });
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
      usernameFragment: string | null,
    ) => {
      const hub = hubRef.current;
      return hub
        ? hub.sendIceCandidate(
            candidate,
            sdpMid,
            sdpMLineIndex,
            usernameFragment,
          )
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
    role: context?.currentUserRole ?? 'unknown',
    sessionId: diagnosticSessionIdRef.current,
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
      logRtc('signal-waiting-room-status', { status: event.status });
      hasEnteredWaitingRoomRef.current = true;
      setWaitingStatus(event);
      setStage('waiting');
      setSessionError(null);
    },
    [],
  );

  const handleCallReadyToStart = useCallback(
    async (event: CallReadyToStartEvent) => {
      logRtc('signal-call-ready', {
        shouldCreateOffer: event.shouldCreateOffer,
      });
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
    logRtc('signal-offer-received', { sdpLength: sdp.length });
    void peerRef.current?.handleOffer(sdp).catch((error: unknown) => {
      setSessionError(getErrorMessage(error));
    });
  }, []);

  const handleReceiveAnswer = useCallback((sdp: string) => {
    logRtc('signal-answer-received', { sdpLength: sdp.length });
    void peerRef.current?.handleAnswer(sdp).catch((error: unknown) => {
      setSessionError(getErrorMessage(error));
    });
  }, []);

  const handleReceiveIceCandidate = useCallback(
    (
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
      usernameFragment: string | null,
    ) => {
      logRtc('signal-ice-candidate-received', {
        sdpMid,
        sdpMLineIndex,
      });
      void peerRef.current
        ?.handleIceCandidate(
          candidate,
          sdpMid,
          sdpMLineIndex,
          usernameFragment,
        )
        .catch((error: unknown) => {
          setSessionError(getErrorMessage(error));
        });
    },
    [],
  );

  const handleRequestIceRestart = useCallback(() => {
    logRtc('signal-ice-restart-requested');
    if (context?.currentUserRole !== 'Psychologist') {
      setSessionError('El reinicio ICE solo puede iniciarlo el psicólogo.');
      return;
    }
    if (!peerRef.current) {
      setSessionError('No hay una conexión WebRTC activa para reiniciar.');
      return;
    }
    peerRef.current.retryIce();
  }, [context?.currentUserRole]);

  const handlePeerLeft = useCallback((event: PeerLeftEvent) => {
    logRtc('signal-peer-left', { role: event.role });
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
    onRequestIceRestart: handleRequestIceRestart,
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

  const retryIce = useCallback(async () => {
    setSessionError(null);
    if (context?.currentUserRole === 'Psychologist') {
      peerRef.current?.retryIce();
      return;
    }

    try {
      const currentHub = hubRef.current;
      if (!currentHub) {
        throw new Error('La conexión de señalización no está disponible.');
      }
      await currentHub.requestIceRestart();
    } catch (error) {
      setSessionError(
        `No se pudo solicitar el reinicio de la conexión. ${getErrorMessage(error)}`,
      );
    }
  }, [context?.currentUserRole]);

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

    if (callStartedAt === null) {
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
  }, [appointmentId, callStartedAt, hub, media, peer]);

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

  useEffect(() => {
    if (stage !== 'active' || !context) {
      return;
    }
    const appointmentIdForCall = appointmentId;
    if (!appointmentIdForCall) {
      return;
    }

    const scheduledEnd = Date.parse(context.scheduledEndUtc);
    const finishAtExpiry = () => {
      if (!Number.isFinite(scheduledEnd) || Date.now() < scheduledEnd) {
        return;
      }

      peer.close();
      media.stop();
      void hub.leaveRoom().catch(() => undefined);
      void endVideoCall(appointmentIdForCall).then(() => {
        setStage('ended');
        setIsJoined(false);
      }).catch((error: unknown) => {
        setSessionError(getErrorMessage(error));
      });
    };

    const remainingMilliseconds = Math.max(0, scheduledEnd - Date.now());
    const timeoutId = window.setTimeout(finishAtExpiry, remainingMilliseconds);
    return () => window.clearTimeout(timeoutId);
  }, [appointmentId, context, hub, media, peer, stage]);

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
    isIceRestartExhausted: peer.isIceRestartExhausted,
    hubConnectionState: hub.connectionState,
    hubError: hub.error,
    sessionError,
    callStartedAt,
    join,
    retryConnection,
    retryIce,
    finish,
  };
}

export function getVideoCallContextErrorStatus(error: unknown): number | undefined {
  return error instanceof ApiError ? error.status : undefined;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Inténtalo de nuevo.';
}
