import type { VideoCallContext, VideoCallStage } from '../types/videoCall.types';
import type { VideoCallConnectionState, WaitingRoomStatusEvent } from '../types/videoCall.types';
import type { UseLocalMediaResult } from '../hooks/useLocalMedia';
import { LocalVideoPreview } from './LocalVideoPreview';
import { ParticipantAvatar } from './ParticipantAvatar';

interface WaitingRoomViewProps {
  context: VideoCallContext;
  stage: VideoCallStage;
  connectionState: VideoCallConnectionState;
  waitingStatus: WaitingRoomStatusEvent | null;
  localMedia: UseLocalMediaResult;
  error: string | null;
  isEnding: boolean;
  onJoin: () => void;
  onRetry: () => void;
  onEnd: () => void;
  onBack: () => void;
}

export function WaitingRoomView({
  context,
  stage,
  connectionState,
  waitingStatus,
  localMedia,
  error,
  isEnding,
  onJoin,
  onRetry,
  onEnd,
  onBack,
}: WaitingRoomViewProps) {
  const localParticipant =
    context.currentUserRole === 'Client'
      ? context.clientInfo
      : context.psychologistInfo;
  const remoteParticipant =
    context.currentUserRole === 'Client'
      ? context.psychologistInfo
      : context.clientInfo;
  const isInRoom =
    stage === 'waiting' || stage === 'peer-left' || stage === 'connecting';

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-on-surface sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Espacio de atención
          </p>
          <h1 className="font-editorial text-3xl tracking-tight sm:text-4xl">
            {stage === 'peer-left' ? 'Volviendo a la sala de espera' : 'Sala de espera'}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {new Date(context.scheduledStartUtc).toLocaleString('es-HN', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: 'America/Tegucigalpa',
            })}
            {' · '}
            {localParticipant.fullName} ·{' '}
            {context.currentUserRole === 'Client' ? 'Paciente' : 'Psicólogo'}
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <section className="space-y-3">
            <LocalVideoPreview
              participantName={localParticipant.fullName}
              stream={localMedia.stream}
              videoEnabled={localMedia.videoEnabled}
            />
            {localMedia.error && (
              <p
                className="rounded-xl bg-secondary-fixed px-4 py-3 text-sm text-on-secondary-fixed"
                role="status"
              >
                {localMedia.error}
              </p>
            )}
          </section>

          <section className="flex flex-col gap-5 rounded-2xl bg-surface-container-lowest p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-4">
              <ParticipantAvatar name={remoteParticipant.fullName} sizeClassName="h-14 w-14 text-base" />
              <div>
                <p className="font-semibold text-on-surface">
                  {remoteParticipant.fullName}
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {context.currentUserRole === 'Client'
                    ? remoteParticipant.specialty ?? 'Psicólogo'
                    : 'Paciente'}
                </p>
              </div>
            </div>

            {isInRoom ? (
              <div
                aria-live="polite"
                className="rounded-xl bg-primary-fixed/60 p-4"
                role="status"
              >
                <p className="font-semibold text-on-primary-fixed">
                  {stage === 'peer-left'
                    ? 'El participante se desconectó.'
                    : connectionState === 'reconnecting'
                      ? 'Reconectando con la sala…'
                      : 'Esperando a que la otra persona se una a la sesión…'}
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  {waitingStatus?.status === 'WaitingForPeer'
                    ? 'Te avisaremos en cuanto ambos estén listos.'
                    : 'Mantén esta ventana abierta para continuar.'}
                </p>
                <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                  Sala segura · {connectionState === 'connected' ? 'Conectado' : 'Conectando'}
                </span>
              </div>
            ) : (
              <div className="rounded-xl bg-surface-container-low p-4">
                <p className="font-semibold text-on-surface">
                  Tómate un momento antes de comenzar.
                </p>
                <p className="mt-1 text-sm leading-6 text-on-surface-variant">
                  Comprueba tu cámara y micrófono. La sesión empezará cuando ambos
                  participantes estén en la sala.
                </p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <MediaToggle
                enabled={localMedia.audioEnabled}
                label={localMedia.audioEnabled ? 'Micrófono activo' : 'Micrófono apagado'}
                onClick={() => void localMedia.toggleAudio()}
                icon={localMedia.audioEnabled ? 'mic' : 'mic_off'}
              />
              <MediaToggle
                enabled={localMedia.videoEnabled}
                label={localMedia.videoEnabled ? 'Cámara activa' : 'Cámara apagada'}
                onClick={() => void localMedia.toggleVideo()}
                icon={localMedia.videoEnabled ? 'videocam' : 'videocam_off'}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {localMedia.audioDevices.length > 1 && (
                <DeviceSelect
                  devices={localMedia.audioDevices}
                  label="Micrófono"
                  onChange={(deviceId) => void localMedia.selectAudioDevice(deviceId)}
                  selectedDeviceId={localMedia.selectedAudioDeviceId}
                />
              )}
              {localMedia.videoDevices.length > 1 && (
                <DeviceSelect
                  devices={localMedia.videoDevices}
                  label="Cámara"
                  onChange={(deviceId) => void localMedia.selectVideoDevice(deviceId)}
                  selectedDeviceId={localMedia.selectedVideoDeviceId}
                />
              )}
            </div>

            {error && (
              <p
                className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container"
                role="alert"
              >
                {error}
              </p>
            )}

            {stage === 'preview' ? (
              <div className="flex flex-wrap gap-3">
                <button
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:bg-primary-fixed-dim disabled:text-on-primary-fixed-variant"
                  disabled={localMedia.isLoading}
                  onClick={onJoin}
                  type="button"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    videocam
                  </span>
                  {localMedia.isLoading ? 'Preparando dispositivos…' : 'Entrar a la sala'}
                </button>
                <button
                  className="min-h-12 rounded-xl bg-surface-container px-4 py-3 text-sm font-semibold text-primary hover:bg-surface-container-high"
                  onClick={onBack}
                  type="button"
                >
                  Volver a mis citas
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {connectionState === 'failed' && (
                  <button
                    className="min-h-11 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-container"
                    onClick={onRetry}
                    type="button"
                  >
                    Reintentar conexión
                  </button>
                )}
                <button
                  className="min-h-11 rounded-xl bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={isEnding}
                  onClick={onEnd}
                  type="button"
                >
                  {isEnding ? 'Saliendo…' : 'Salir de la sala'}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

interface MediaToggleProps {
  enabled: boolean;
  icon: string;
  label: string;
  onClick: () => void;
}

function MediaToggle({ enabled, icon, label, onClick }: MediaToggleProps) {
  return (
    <button
      aria-pressed={enabled}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-surface-container px-3 py-2.5 text-left text-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      onClick={onClick}
      type="button"
    >
      <span className="material-symbols-outlined text-primary" aria-hidden="true">
        {icon}
      </span>
      {label}
    </button>
  );
}

interface DeviceSelectProps {
  devices: MediaDeviceInfo[];
  label: string;
  onChange: (deviceId: string) => void;
  selectedDeviceId: string;
}

function DeviceSelect({
  devices,
  label,
  onChange,
  selectedDeviceId,
}: DeviceSelectProps) {
  return (
    <label className="grid gap-1.5 text-xs font-semibold text-on-surface-variant">
      {label}
      <select
        className="min-h-10 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40"
        onChange={(event) => onChange(event.target.value)}
        value={selectedDeviceId}
      >
        <option value="">Dispositivo predeterminado</option>
        {devices.map((device, index) => (
          <option key={device.deviceId} value={device.deviceId}>
            {device.label || `${label} ${index + 1}`}
          </option>
        ))}
      </select>
    </label>
  );
}
