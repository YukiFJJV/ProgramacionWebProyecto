import { useEffect, useRef } from 'react';
import type { RemoteMediaState } from '../types/videoCall.types';
import { ParticipantAvatar } from './ParticipantAvatar';

interface RemoteVideoStageProps {
  stream: MediaStream | null;
  mediaState: RemoteMediaState | null;
  participantName: string;
  participantRole: string;
}

export function RemoteVideoStage({
  stream,
  mediaState,
  participantName,
  participantRole,
}: RemoteVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasVideoTrack = Boolean(
    stream?.getVideoTracks().some((track) => track.readyState === 'live'),
  );
  const showVideo = hasVideoTrack && mediaState?.videoEnabled !== false;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.srcObject = stream;
    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  return (
    <div className="relative flex aspect-video min-h-[260px] items-center justify-center overflow-hidden rounded-2xl bg-surface-container-high">
      {showVideo ? (
        <video
          autoPlay
          className="h-full w-full object-cover"
          playsInline
          ref={videoRef}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-primary-fixed/40 p-6 text-center">
          <ParticipantAvatar name={participantName} />
          <div>
            <p className="font-semibold text-on-surface">{participantName}</p>
            <p className="mt-1 text-sm text-on-surface-variant">
              {mediaState?.videoEnabled === false
                ? 'Cámara apagada'
                : 'Esperando video del participante…'}
            </p>
          </div>
        </div>
      )}
      <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-inverse-surface/75 px-3 py-1.5 text-xs font-semibold text-inverse-on-surface">
          {participantName} · {participantRole}
        </span>
        {mediaState?.audioEnabled === false && (
          <span className="inline-flex items-center gap-1 rounded-full bg-inverse-surface/75 px-3 py-1.5 text-xs font-semibold text-inverse-on-surface">
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              mic_off
            </span>
            Silenciado
          </span>
        )}
      </div>
    </div>
  );
}
