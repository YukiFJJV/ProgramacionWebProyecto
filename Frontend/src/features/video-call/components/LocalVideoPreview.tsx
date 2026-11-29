import { useEffect, useRef } from 'react';
import { ParticipantAvatar } from './ParticipantAvatar';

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

  return (
    <div
      aria-label={`Vista previa de ${participantName}`}
      className={`relative isolate overflow-hidden rounded-2xl bg-surface-container ${
        compact ? 'aspect-video' : 'aspect-video min-h-[220px]'
      }`}
    >
      {hasVideo ? (
        <video
          autoPlay
          className="h-full w-full scale-x-[-1] object-cover"
          muted
          playsInline
          ref={videoRef}
        />
      ) : (
        <div
          className={`flex h-full flex-col items-center justify-center gap-3 bg-primary-fixed/40 p-5 text-center ${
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
      <span className="absolute bottom-3 left-3 rounded-full bg-inverse-surface/75 px-3 py-1 text-xs font-medium text-inverse-on-surface">
        Tú
      </span>
    </div>
  );
}
