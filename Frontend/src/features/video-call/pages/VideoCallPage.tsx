import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  getVideoCallContextErrorStatus,
  useVideoCallSession,
} from '../hooks/useVideoCallSession';
import { ActiveCallView } from '../components/ActiveCallView';
import { WaitingRoomView } from '../components/WaitingRoomView';

export function VideoCallPage() {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const [isFinishing, setIsFinishing] = useState(false);
  const session = useVideoCallSession(appointmentId);

  if (session.isLoadingContext) {
    return (
      <main
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-background px-6 text-on-surface-variant"
      >
        <div className="flex items-center gap-3 rounded-2xl bg-surface-container-lowest px-6 py-5 shadow-sm">
          <span className="material-symbols-outlined animate-spin text-primary" aria-hidden="true">
            progress_activity
          </span>
          <p>Preparando la sala de videollamadas…</p>
        </div>
      </main>
    );
  }

  if (!session.context) {
    const status = getVideoCallContextErrorStatus(session.contextError);
    const isAccessDenied = status === 403 || status === 404;

    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-on-surface">
        <section className="w-full max-w-lg rounded-2xl bg-surface-container-lowest p-7 text-center shadow-sm sm:p-9">
          <span
            className="material-symbols-outlined text-4xl text-primary"
            aria-hidden="true"
          >
            {isAccessDenied ? 'lock' : 'error'}
          </span>
          <h1 className="mt-4 font-editorial text-3xl tracking-tight">
            {isAccessDenied
              ? 'No puedes acceder a esta videollamada'
              : 'No se pudo preparar la sala'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-on-surface-variant">
            {isAccessDenied
              ? 'La cita no existe o no tienes autorización para unirte. Verifica que hayas iniciado sesión con la cuenta participante.'
              : getErrorMessage(session.contextError)}
          </p>
          <Link
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-container"
            to="/appointments"
          >
            Volver a mis citas
          </Link>
        </section>
      </main>
    );
  }

  if (session.stage === 'ended') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-on-surface">
        <section className="w-full max-w-lg rounded-2xl bg-surface-container-lowest p-7 text-center shadow-sm sm:p-9">
          <span
            className="material-symbols-outlined text-4xl text-primary"
            aria-hidden="true"
          >
            call_end
          </span>
          <h1 className="mt-4 font-editorial text-3xl tracking-tight">
            Has salido de la sala
          </h1>
          <p className="mt-3 text-sm leading-6 text-on-surface-variant">
            {session.sessionError ??
              'La cámara y el micrófono se han desconectado correctamente.'}
          </p>
          <button
            className="mt-6 min-h-11 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-container"
            onClick={() => navigate('/appointments', { replace: true })}
            type="button"
          >
            Volver a mis citas
          </button>
        </section>
      </main>
    );
  }

  async function finishAndShowResult() {
    if (isFinishing) {
      return;
    }

    setIsFinishing(true);
    try {
      await session.finish();
    } finally {
      setIsFinishing(false);
    }
  }

  if (session.stage === 'active' && session.remoteParticipant) {
    return (
      <ActiveCallView
        callStartedAt={session.callStartedAt}
        connectionState={getCallConnectionState(
          session.peerConnectionState,
          session.hubConnectionState,
        )}
        context={session.context}
        error={session.sessionError ?? session.media.error}
        isIceRestartExhausted={session.isIceRestartExhausted}
        isEnding={isFinishing}
        localMedia={session.media}
        onEnd={() => void finishAndShowResult()}
        onRetryIce={() => void session.retryIce()}
        onToggleAudio={() => void session.media.toggleAudio()}
        onToggleVideo={() => void session.media.toggleVideo()}
        remoteMediaState={session.remoteMediaState}
        remoteParticipant={session.remoteParticipant}
        remoteStream={session.remoteStream}
      />
    );
  }

  return (
    <WaitingRoomView
      connectionState={session.hubConnectionState}
      context={session.context}
      error={session.sessionError ?? session.hubError ?? session.media.error}
      isEnding={isFinishing}
      localMedia={session.media}
      onBack={() => navigate('/appointments')}
      onEnd={() => void finishAndShowResult()}
      onJoin={session.join}
      onRetry={() => void session.retryConnection()}
      stage={session.stage}
      waitingStatus={session.waitingStatus}
    />
  );
}

function getCallConnectionState(
  peerState: RTCPeerConnectionState | 'closed',
  hubState: ReturnType<typeof useVideoCallSession>['hubConnectionState'],
) {
  if (peerState === 'connected') {
    return 'connected';
  }
  if (peerState === 'failed' || hubState === 'failed') {
    return 'failed';
  }
  if (hubState === 'reconnecting') {
    return 'reconnecting';
  }
  if (peerState === 'disconnected' || hubState === 'disconnected') {
    return 'disconnected';
  }
  return 'connecting';
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Inténtalo de nuevo o vuelve a tus citas.';
}
