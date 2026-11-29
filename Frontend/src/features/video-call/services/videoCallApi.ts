import {
  apiRequest,
  apiRequestNoContent,
  ApiError,
} from '../../../shared/api/httpClient';
import type {
  IceServersResponse,
  VideoCallContext,
} from '../types/videoCall.types';

export async function getVideoCallContext(
  appointmentId: string,
  signal?: AbortSignal,
): Promise<VideoCallContext> {
  const response = await apiRequest<unknown>(
    `/appointments/${encodeURIComponent(appointmentId)}/video-call/context`,
    { signal },
  );

  if (!isVideoCallContext(response)) {
    throw new ApiError('El servidor devolvió un contexto de videollamada inválido.');
  }

  return response;
}

export async function getIceServers(
  appointmentId: string,
  signal?: AbortSignal,
): Promise<IceServersResponse> {
  const response = await apiRequest<unknown>(
    `/appointments/${encodeURIComponent(appointmentId)}/video-call/ice-servers`,
    { signal },
  );

  if (!isIceServersResponse(response)) {
    throw new ApiError('El servidor devolvió una configuración ICE inválida.');
  }

  return response;
}

export function endVideoCall(appointmentId: string): Promise<void> {
  return apiRequestNoContent(
    `/appointments/${encodeURIComponent(appointmentId)}/video-call/end`,
    { method: 'POST' },
  );
}

function isVideoCallContext(value: unknown): value is VideoCallContext {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const context = value as Record<string, unknown>;
  return (
    typeof context.appointmentId === 'string' &&
    isIsoDate(context.scheduledStartUtc) &&
    isIsoDate(context.scheduledEndUtc) &&
    (context.currentUserRole === 'Client' ||
      context.currentUserRole === 'Psychologist') &&
    isParticipantInfo(context.clientInfo) &&
    isParticipantInfo(context.psychologistInfo) &&
    Array.isArray(context.iceServers) &&
    context.iceServers.every(isIceServer)
  );
}

function isParticipantInfo(value: unknown): value is VideoCallContext['clientInfo'] {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const participant = value as Record<string, unknown>;
  return (
    typeof participant.userId === 'string' &&
    typeof participant.fullName === 'string' &&
    (participant.specialty === undefined ||
      participant.specialty === null ||
      typeof participant.specialty === 'string') &&
    (participant.avatarUrl === undefined ||
      participant.avatarUrl === null ||
      typeof participant.avatarUrl === 'string')
  );
}

function isIceServer(value: unknown): value is RTCIceServer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const server = value as Record<string, unknown>;
  const urls = server.urls;
  return (
    (typeof urls === 'string' && urls.length > 0) ||
    (Array.isArray(urls) &&
      urls.length > 0 &&
      urls.every((url) => typeof url === 'string' && url.length > 0))
  ) &&
    (server.username === undefined ||
      server.username === null ||
      typeof server.username === 'string') &&
    (server.credential === undefined ||
      server.credential === null ||
      typeof server.credential === 'string');
}

function isIceServersResponse(value: unknown): value is IceServersResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const iceServers = (value as Record<string, unknown>).iceServers;
  return Array.isArray(iceServers) && iceServers.every(isIceServer);
}

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}
