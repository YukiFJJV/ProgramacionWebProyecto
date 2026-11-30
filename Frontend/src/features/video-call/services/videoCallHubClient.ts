import {
  HubConnectionBuilder,
  LogLevel,
} from '@microsoft/signalr';
import {
  API_BASE_URL,
  getCurrentAccessToken,
} from '../../../shared/api/httpClient';

export function createVideoCallHubClient() {
  const connection = new HubConnectionBuilder()
    .withUrl(`${API_BASE_URL}/hubs/video-call`, {
      accessTokenFactory: () => {
        const accessToken = getCurrentAccessToken();
        if (!accessToken) {
          throw new Error('Tu sesión expiró. Inicia sesión para continuar.');
        }

        return accessToken;
      },
    })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build();

  return {
    connection,
    joinWaitingRoom: (appointmentId: string) =>
      connection.invoke<void>('JoinWaitingRoom', appointmentId),
    leaveWaitingRoom: (appointmentId: string) =>
      connection.invoke<void>('LeaveWaitingRoom', appointmentId),
    sendOffer: (appointmentId: string, sdp: string) =>
      connection.invoke<void>('SendOffer', appointmentId, sdp),
    sendAnswer: (appointmentId: string, sdp: string) =>
      connection.invoke<void>('SendAnswer', appointmentId, sdp),
    sendIceCandidate: (
      appointmentId: string,
      candidate: string,
      sdpMid: string | null,
      sdpMLineIndex: number | null,
      usernameFragment: string | null,
    ) =>
      connection.invoke<void>(
        'SendIceCandidate',
        appointmentId,
        candidate,
        sdpMid,
        sdpMLineIndex,
        usernameFragment,
      ),
    requestIceRestart: (appointmentId: string) =>
      connection.invoke<void>('RequestIceRestart', appointmentId),
  };
}
