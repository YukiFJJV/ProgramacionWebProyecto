import type {
  RemoteMediaState,
  VideoCallConnectionState,
  VideoCallContext,
  VideoCallParticipantInfo,
} from '../types/videoCall.types';
import type { UseLocalMediaResult } from '../hooks/useLocalMedia';
import { CallControlBar } from './CallControlBar';
import { LocalVideoPreview } from './LocalVideoPreview';
import { RemoteVideoStage } from './RemoteVideoStage';

interface ActiveCallViewProps {
  context: VideoCallContext;
  remoteParticipant: VideoCallParticipantInfo;
  remoteStream: MediaStream | null;
  remoteMediaState: RemoteMediaState | null;
  localMedia: UseLocalMediaResult;
  connectionState: VideoCallConnectionState;
  isIceRestartExhausted: boolean;
  callStartedAt: number | null;
  isEnding: boolean;
  error: string | null;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onRetryIce: () => void;
  onEnd: () => void;
}

export function ActiveCallView({
  context,
  remoteParticipant,
  remoteStream,
  remoteMediaState,
  localMedia,
  connectionState,
  isIceRestartExhausted,
  callStartedAt,
  isEnding,
  error,
  onToggleAudio,
  onToggleVideo,
  onRetryIce,
  onEnd,
}: ActiveCallViewProps) {
  const localParticipant =
    context.currentUserRole === 'Client'
      ? context.clientInfo
      : context.psychologistInfo;
  const remoteRole =
    context.currentUserRole === 'Client' ? 'Psicólogo' : 'Paciente';

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-on-surface sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Sesión privada
            </p>
            <h1 className="mt-2 font-editorial text-3xl tracking-tight sm:text-4xl">
              En llamada
            </h1>
          </div>
          <p className="text-sm text-on-surface-variant">
            {localParticipant.fullName} ·{' '}
            {context.currentUserRole === 'Client' ? 'Paciente' : 'Psicólogo'}
          </p>
        </header>

        <section
          aria-label="Videollamada"
          className="relative overflow-hidden rounded-2xl bg-surface-container-lowest p-2 shadow-sm sm:p-3"
        >
          <RemoteVideoStage
            mediaState={remoteMediaState}
            participantName={remoteParticipant.fullName}
            participantRole={remoteRole}
            stream={remoteStream}
          />
          <div className="absolute right-4 top-4 w-[34%] max-w-[220px] overflow-hidden rounded-xl border-2 border-surface-container-lowest shadow-lg sm:right-6 sm:top-6">
            <LocalVideoPreview
              compact
              participantName={localParticipant.fullName}
              stream={localMedia.stream}
              videoEnabled={localMedia.videoEnabled}
            />
          </div>
        </section>

        {error && (
          <p
            className="rounded-xl bg-error-container px-4 py-3 text-sm text-on-error-container"
            role="alert"
          >
            {error}
          </p>
        )}

        {(connectionState !== 'connected' || isIceRestartExhausted) && (
          <button
            className="min-h-11 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isEnding}
            onClick={onRetryIce}
            type="button"
          >
            Reintentar conexión
          </button>
        )}

        <CallControlBar
          audioEnabled={localMedia.audioEnabled}
          startedAt={callStartedAt}
          connectionState={connectionState}
          isEnding={isEnding}
          onEnd={onEnd}
          onToggleAudio={onToggleAudio}
          onToggleVideo={onToggleVideo}
          videoEnabled={localMedia.videoEnabled}
        />
      </div>
    </main>
  );
}
