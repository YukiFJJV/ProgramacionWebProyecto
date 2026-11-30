import { useEffect, useRef, useState } from 'react';
import type { RemoteMediaState } from '../types/videoCall.types';
import { ParticipantAvatar } from './ParticipantAvatar';
import { logRtc } from '../services/rtcDiagnostics';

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
  const [playbackBlocked, setPlaybackBlocked] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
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
    setPlaybackBlocked(false);
    setPlaybackError(null);
    if (stream) {
      void video.play().then(() => {
        setPlaybackBlocked(false);
      }).catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          setPlaybackBlocked(true);
          logRtc('remote-playback-blocked', { name: error.name });
          return;
        }

        setPlaybackError(
          error instanceof Error
            ? error.message
            : 'No se pudo iniciar la reproducción remota.',
        );
        logRtc('remote-playback-failed', {
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      });
    }
    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  async function activatePlayback() {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    try {
      await video.play();
      setPlaybackBlocked(false);
      setPlaybackError(null);
    } catch (error: unknown) {
      setPlaybackError(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar la reproducción remota.',
      );
    }
  }

  return (
    <div className="relative flex aspect-video min-h-[260px] items-center justify-center overflow-hidden rounded-2xl bg-surface-container-high">
      <video
        aria-label={`Audio y video de ${participantName}`}
        autoPlay
        className={
          showVideo
            ? 'absolute inset-0 h-full w-full object-cover'
            : 'absolute h-px w-px overflow-hidden opacity-0'
        }
        playsInline
        ref={videoRef}
      />
      {!showVideo && (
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
      {(playbackBlocked || playbackError) && (
        <div className="absolute inset-x-4 top-4 z-10 rounded-xl bg-surface-container-lowest/95 p-4 text-center shadow-sm">
          <p className="text-sm text-on-surface-variant" role={playbackError ? 'alert' : 'status'}>
            {playbackError ??
              'El navegador requiere que actives la reproducción remota.'}
          </p>
          <button
            className="mt-3 min-h-10 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-container"
            onClick={() => void activatePlayback()}
            type="button"
          >
            Activar audio y video
          </button>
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
