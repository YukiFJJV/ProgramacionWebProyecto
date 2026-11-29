import { useEffect, useState } from 'react';
import type { VideoCallConnectionState } from '../types/videoCall.types';

interface CallControlBarProps {
  audioEnabled: boolean;
  videoEnabled: boolean;
  connectionState: VideoCallConnectionState;
  startedAt: number | null;
  isEnding: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onEnd: () => void;
}

export function CallControlBar({
  audioEnabled,
  videoEnabled,
  connectionState,
  startedAt,
  isEnding,
  onToggleAudio,
  onToggleVideo,
  onEnd,
}: CallControlBarProps) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const elapsedSeconds = startedAt
    ? Math.max(0, Math.floor((now - startedAt) / 1_000))
    : 0;
  const duration = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(elapsedSeconds % 60).padStart(2, '0')}`;
  const connectionLabel: Record<VideoCallConnectionState, string> = {
    disconnected: 'Desconectado',
    connecting: 'Conectando…',
    connected: 'Conectado',
    reconnecting: 'Reconectando…',
    failed: 'Conexión interrumpida',
  };

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm sm:flex-row sm:px-6">
      <div className="flex items-center gap-3 text-sm text-on-surface-variant">
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 rounded-full ${
            connectionState === 'connected'
              ? 'bg-primary'
              : connectionState === 'failed' || connectionState === 'disconnected'
                ? 'bg-error'
                : 'animate-pulse bg-secondary'
          }`}
        />
        <span aria-live="polite">{connectionLabel[connectionState]}</span>
        <span aria-label="Duración de la llamada" className="font-mono tabular-nums">
          {duration}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          aria-label={audioEnabled ? 'Silenciar micrófono' : 'Activar micrófono'}
          aria-pressed={audioEnabled}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-container text-primary transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          onClick={onToggleAudio}
          type="button"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            {audioEnabled ? 'mic' : 'mic_off'}
          </span>
        </button>
        <button
          aria-label={videoEnabled ? 'Apagar cámara' : 'Encender cámara'}
          aria-pressed={videoEnabled}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-container text-primary transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          onClick={onToggleVideo}
          type="button"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            {videoEnabled ? 'videocam' : 'videocam_off'}
          </span>
        </button>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-error px-4 py-2.5 text-sm font-semibold text-on-error transition-colors hover:bg-error/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/40 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isEnding}
          onClick={onEnd}
          type="button"
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
            call_end
          </span>
          {isEnding ? 'Finalizando…' : 'Finalizar llamada'}
        </button>
      </div>
    </div>
  );
}
