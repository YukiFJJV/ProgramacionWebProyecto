import { useCallback, useEffect, useRef, useState } from 'react';
import { HubConnectionState } from '@microsoft/signalr';
import { createVideoCallHubClient } from '../services/videoCallHubClient';
import type {
  CallReadyToStartEvent,
  PeerLeftEvent,
  VideoCallConnectionState,
  WaitingRoomStatusEvent,
} from '../types/videoCall.types';

export interface VideoCallHubHandlers {
  onWaitingRoomStatus: (event: WaitingRoomStatusEvent) => void;
  onCallReadyToStart: (event: CallReadyToStartEvent) => void;
  onReceiveOffer: (sdp: string) => void;
  onReceiveAnswer: (sdp: string) => void;
  onReceiveIceCandidate: (
    candidate: string,
    sdpMid: string | null,
    sdpMLineIndex: number | null,
    usernameFragment: string | null,
  ) => void;
  onRequestIceRestart: () => void;
  onPeerLeft: (event: PeerLeftEvent) => void;
  onError: (message: string) => void;
}

interface UseVideoCallHubOptions {
  appointmentId: string;
  enabled: boolean;
  handlers: VideoCallHubHandlers;
}

export function useVideoCallHub({
  appointmentId,
  enabled,
  handlers,
}: UseVideoCallHubOptions) {
  const [connectionState, setConnectionState] =
    useState<VideoCallConnectionState>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const clientRef = useRef<ReturnType<typeof createVideoCallHubClient> | null>(
    null,
  );
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const reportError = useCallback((connectionError: unknown) => {
    const message =
      connectionError instanceof Error
        ? connectionError.message
        : 'No se pudo conectar con la sala de videollamadas.';
    setError(message);
    handlersRef.current.onError(message);
  }, []);

  const joinRoom = useCallback(async () => {
    const client = clientRef.current;
    if (!client || client.connection.state !== HubConnectionState.Connected) {
      throw new Error('La conexión de la sala no está activa.');
    }

    await client.joinWaitingRoom(appointmentId);
  }, [appointmentId]);

  const leaveRoom = useCallback(async () => {
    const client = clientRef.current;
    if (client?.connection.state === HubConnectionState.Connected) {
      await client.leaveWaitingRoom(appointmentId);
    }
  }, [appointmentId]);

  const retry = useCallback(async () => {
    const client = clientRef.current;
    if (!client) {
      return;
    }

    setError(null);
    try {
      if (client.connection.state !== HubConnectionState.Connected) {
        setConnectionState('connecting');
        await client.connection.start();
        setConnectionState('connected');
      }
      await client.joinWaitingRoom(appointmentId);
    } catch (connectionError) {
      setConnectionState('failed');
      reportError(connectionError);
    }
  }, [appointmentId, reportError]);

  const sendOffer = useCallback(
    async (sdp: string) => {
      const client = clientRef.current;
      if (!client || client.connection.state !== HubConnectionState.Connected) {
        throw new Error('No se puede enviar la oferta: SignalR está desconectado.');
      }
      await client.sendOffer(appointmentId, sdp);
    },
    [appointmentId],
  );

  const sendAnswer = useCallback(
    async (sdp: string) => {
      const client = clientRef.current;
      if (!client || client.connection.state !== HubConnectionState.Connected) {
        throw new Error('No se puede enviar la respuesta: SignalR está desconectado.');
      }
      await client.sendAnswer(appointmentId, sdp);
    },
    [appointmentId],
  );

  const sendIceCandidate = useCallback(
    async (
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
      usernameFragment: string | null,
    ) => {
      const client = clientRef.current;
      if (!client || client.connection.state !== HubConnectionState.Connected) {
        throw new Error('No se puede enviar ICE: SignalR está desconectado.');
      }
      await client.sendIceCandidate(
        appointmentId,
        candidate,
        sdpMid,
        sdpMLineIndex,
        usernameFragment,
      );
    },
    [appointmentId],
  );

  const requestIceRestart = useCallback(async () => {
    const client = clientRef.current;
    if (!client || client.connection.state !== HubConnectionState.Connected) {
      throw new Error('No se puede solicitar un reinicio ICE: SignalR está desconectado.');
    }
    await client.requestIceRestart(appointmentId);
  }, [appointmentId]);

  useEffect(() => {
    if (!enabled) {
      setConnectionState('disconnected');
      return;
    }

    let disposed = false;
    const client = createVideoCallHubClient();
    const { connection } = client;
    clientRef.current = client;

    const onWaitingRoomStatus = (event: WaitingRoomStatusEvent) =>
      handlersRef.current.onWaitingRoomStatus(event);
    const onCallReadyToStart = (event: CallReadyToStartEvent) =>
      handlersRef.current.onCallReadyToStart(event);
    const onReceiveOffer = (sdp: string) =>
      handlersRef.current.onReceiveOffer(sdp);
    const onReceiveAnswer = (sdp: string) =>
      handlersRef.current.onReceiveAnswer(sdp);
    const onReceiveIceCandidate = (
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
      usernameFragment: string | null,
    ) =>
      handlersRef.current.onReceiveIceCandidate(
        candidate,
        sdpMid,
        sdpMLineIndex,
        usernameFragment,
      );
    const onRequestIceRestart = () =>
      handlersRef.current.onRequestIceRestart();
    const onPeerLeft = (role: string, userId: string) =>
      handlersRef.current.onPeerLeft({ role, userId });

    connection.on('WaitingRoomStatus', onWaitingRoomStatus);
    connection.on('CallReadyToStart', onCallReadyToStart);
    connection.on('ReceiveOffer', onReceiveOffer);
    connection.on('ReceiveAnswer', onReceiveAnswer);
    connection.on('ReceiveIceCandidate', onReceiveIceCandidate);
    connection.on('RequestIceRestart', onRequestIceRestart);
    connection.on('PeerLeft', onPeerLeft);
    connection.onreconnecting(() => {
      if (!disposed) {
        setConnectionState('reconnecting');
      }
    });
    connection.onreconnected(() => {
      if (disposed) {
        return;
      }

      setConnectionState('connected');
      void client.joinWaitingRoom(appointmentId).catch(reportError);
    });
    connection.onclose((connectionError) => {
      if (!disposed) {
        setConnectionState('disconnected');
        if (connectionError) {
          reportError(connectionError);
        }
      }
    });

    async function connect() {
      setConnectionState('connecting');
      setError(null);
      try {
        await connection.start();
        if (disposed) {
          return;
        }

        setConnectionState('connected');
        await client.joinWaitingRoom(appointmentId);
      } catch (connectionError) {
        if (!disposed) {
          setConnectionState('failed');
          reportError(connectionError);
        }
      }
    }

    void connect();

    return () => {
      disposed = true;
      connection.off('WaitingRoomStatus', onWaitingRoomStatus);
      connection.off('CallReadyToStart', onCallReadyToStart);
      connection.off('ReceiveOffer', onReceiveOffer);
      connection.off('ReceiveAnswer', onReceiveAnswer);
      connection.off('ReceiveIceCandidate', onReceiveIceCandidate);
      connection.off('RequestIceRestart', onRequestIceRestart);
      connection.off('PeerLeft', onPeerLeft);
      if (clientRef.current === client) {
        clientRef.current = null;
      }

      void (async () => {
        if (connection.state === HubConnectionState.Connected) {
          try {
            await client.leaveWaitingRoom(appointmentId);
          } catch (leaveError) {
            console.error('No se pudo salir de la sala SignalR.', leaveError);
          }
        }

        try {
          await connection.stop();
        } catch (stopError) {
          console.error('No se pudo cerrar la conexión SignalR.', stopError);
        }
      })();
    };
  }, [appointmentId, enabled, reportError]);

  return {
    connectionState,
    error,
    joinRoom,
    leaveRoom,
    retry,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    requestIceRestart,
  };
}
