import { useCallback, useEffect, useRef, useState } from 'react';
import { ParticipantAvatar } from './ParticipantAvatar';
import { logRtc } from '../services/rtcDiagnostics';

interface LocalVideoPreviewProps {
  stream: MediaStream | null;
  videoEnabled: boolean;
  participantName: string;
  compact?: boolean;
}

export function LocalVideoPreview({
  stream,
  videoEnabled,
  participantName,
  compact = false,
}: LocalVideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const hasVideo = Boolean(
    videoEnabled &&
      stream?.getVideoTracks().some(
        (track) => track.readyState === 'live' && track.enabled,
      ),
  );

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

  const playPreview = useCallback(async () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    try {
      await video.play();
      setPlaybackError(null);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar la vista previa local.';
      setPlaybackError(message);
      logRtc('local-playback-failed', { message });
    }
  }, []);

  useEffect(() => {
    if (hasVideo) {
      void playPreview();
    } else {
      setPlaybackError(null);
    }
  }, [hasVideo, playPreview, stream]);

  return (
    <div
      aria-label={`Vista previa de ${participantName}`}
      className={`relative isolate overflow-hidden rounded-2xl bg-surface-container ${
        compact ? 'aspect-video' : 'aspect-video min-h-[220px]'
      }`}
    >
      <video
        aria-hidden={!hasVideo}
        autoPlay
        className={`absolute inset-0 h-full w-full scale-x-[-1] object-cover ${
          hasVideo ? 'opacity-100' : 'opacity-0'
        }`}
        muted
        playsInline
        ref={videoRef}
      />
      {!hasVideo && (
        <div
          className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-primary-fixed/40 p-5 text-center ${
            compact ? '' : 'min-h-[220px]'
          }`}
        >
          <ParticipantAvatar
            name={participantName}
            sizeClassName={compact ? 'h-12 w-12 text-sm' : 'h-20 w-20 text-xl'}
          />
          <p className="text-sm font-medium text-on-surface-variant">
            {videoEnabled
              ? 'La cámara no está disponible. Puedes continuar sin video.'
              : 'Tu cámara está apagada.'}
          </p>
        </div>
      )}
      {hasVideo && playbackError && (
        <div className="absolute inset-2 z-20 flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-container-lowest/95 p-3 text-center">
          <p className="text-xs text-on-surface-variant" role="alert">
            No se pudo iniciar la vista previa local: {playbackError}
          </p>
          <button
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
            onClick={() => void playPreview()}
            type="button"
          >
            Reintentar
          </button>
        </div>
      )}
      <span className="absolute bottom-3 left-3 rounded-full bg-inverse-surface/75 px-3 py-1 text-xs font-medium text-inverse-on-surface">
        Tú
      </span>
    </div>
  );
}
