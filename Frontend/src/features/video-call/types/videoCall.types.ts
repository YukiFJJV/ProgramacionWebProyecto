export type VideoCallParticipantRole = 'Client' | 'Psychologist';

export interface VideoCallParticipantInfo {
  userId: string;
  fullName: string;
  specialty?: string | null;
  avatarUrl?: string | null;
}

export interface VideoCallContext {
  appointmentId: string;
  scheduledStartUtc: string;
  scheduledEndUtc: string;
  currentUserRole: VideoCallParticipantRole;
  clientInfo: VideoCallParticipantInfo;
  psychologistInfo: VideoCallParticipantInfo;
  iceServers: RTCIceServer[];
}

export interface IceServersResponse {
  iceServers: RTCIceServer[];
}

export interface WaitingRoomStatusEvent {
  status: 'WaitingForPeer';
  clientPresent: boolean;
  psychologistPresent: boolean;
}

export interface CallReadyToStartEvent {
  appointmentId: string;
  shouldCreateOffer: boolean;
  peer: VideoCallParticipantInfo;
}

export interface PeerLeftEvent {
  role: string;
  userId: string;
}

export interface RemoteMediaState {
  audioEnabled: boolean;
  videoEnabled: boolean;
}

export type VideoCallConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'failed';

export type VideoCallStage =
  | 'preview'
  | 'connecting'
  | 'waiting'
  | 'peer-left'
  | 'active'
  | 'ending'
  | 'ended';
