import { useCallback, useEffect, useRef, useState } from 'react';
import { logRtc } from '../services/rtcDiagnostics';

export interface UseLocalMediaResult {
  stream: MediaStream | null;
  isLoading: boolean;
  error: string | null;
  audioEnabled: boolean;
  videoEnabled: boolean;
  audioDevices: MediaDeviceInfo[];
  videoDevices: MediaDeviceInfo[];
  selectedAudioDeviceId: string;
  selectedVideoDeviceId: string;
  toggleAudio: () => Promise<void>;
  toggleVideo: () => Promise<void>;
  selectAudioDevice: (deviceId: string) => Promise<void>;
  selectVideoDevice: (deviceId: string) => Promise<void>;
  stop: () => void;
}

export function useLocalMedia(enabled = true): UseLocalMediaResult {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState('');
  const [selectedVideoDeviceId, setSelectedVideoDeviceId] = useState('');
  const audioEnabledRef = useRef(audioEnabled);
  const videoEnabledRef = useRef(videoEnabled);

  audioEnabledRef.current = audioEnabled;
  videoEnabledRef.current = videoEnabled;

  const publishStream = useCallback((nextStream: MediaStream | null) => {
    streamRef.current = nextStream;
    setStream(nextStream);
    logRtc('local-media-tracks', {
      tracks: nextStream?.getTracks().map((track) => ({
        kind: track.kind,
        readyState: track.readyState,
        enabled: track.enabled,
        muted: track.muted,
      })) ?? [],
    });
  }, []);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      return;
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      setAudioDevices(devices.filter((device) => device.kind === 'audioinput'));
      setVideoDevices(devices.filter((device) => device.kind === 'videoinput'));
    } catch (mediaError) {
      setError(
        `No se pudieron consultar los dispositivos disponibles. ${getMediaErrorMessage(mediaError)}`,
      );
    }
  }, []);

  const requestAudioTrack = useCallback(async (deviceId?: string) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Este navegador no permite acceder al micrófono.');
    }

    const audio = deviceId ? { deviceId: { exact: deviceId } } : true;
    const audioStream = await navigator.mediaDevices.getUserMedia({
      audio,
      video: false,
    });
    const track = audioStream.getAudioTracks()[0];
    if (!track) {
      stopTracks(audioStream);
      throw new Error('No se encontró una pista de micrófono disponible.');
    }

    return track;
  }, []);

  const requestVideoTrack = useCallback(async (deviceId?: string) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Este navegador no permite acceder a la cámara.');
    }

    const video = deviceId ? { deviceId: { exact: deviceId } } : true;
    const videoStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video,
    });
    const track = videoStream.getVideoTracks()[0];
    if (!track) {
      stopTracks(videoStream);
      throw new Error('No se encontró una pista de cámara disponible.');
    }

    return track;
  }, []);

  const replaceTrack = useCallback(
    (kind: 'audio' | 'video', nextTrack: MediaStreamTrack) => {
      const currentStream = streamRef.current;
      const otherTracks = currentStream
        ?.getTracks()
        .filter((track) => track.kind !== kind) ?? [];
      const oldTracks =
        currentStream?.getTracks().filter((track) => track.kind === kind) ?? [];

      nextTrack.enabled =
        kind === 'audio' ? audioEnabledRef.current : videoEnabledRef.current;
      oldTracks.forEach((track) => {
        currentStream?.removeTrack(track);
        track.stop();
      });

      publishStream(new MediaStream([...otherTracks, nextTrack]));
    },
    [publishStream],
  );

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    let disposed = false;
    setIsLoading(true);


    async function initializeMedia() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Este navegador no admite videollamadas desde esta página.');
        setIsLoading(false);
        return;
      }

      let initialStream: MediaStream | null = null;
      try {
        initialStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: true,
        });
      } catch {
        const tracks: MediaStreamTrack[] = [];
        const failures: string[] = [];

        try {
          tracks.push(await requestAudioTrack());
        } catch (mediaError) {
          failures.push(`Micrófono: ${getMediaErrorMessage(mediaError)}`);
        }

        try {
          tracks.push(await requestVideoTrack());
        } catch (mediaError) {
          failures.push(`Cámara: ${getMediaErrorMessage(mediaError)}`);
        }

        if (tracks.length > 0) {
          initialStream = new MediaStream(tracks);
        }

        if (failures.length > 0) {
          setError(failures.join(' '));
        }
      }

      if (disposed) {
        if (initialStream) {
          stopTracks(initialStream);
        }
        return;
      }

      if (initialStream) {
        const audioTracks = initialStream.getAudioTracks();
        const videoTracks = initialStream.getVideoTracks();
        audioTracks.forEach((track) => {
          track.enabled = true;
        });
        videoTracks.forEach((track) => {
          track.enabled = true;
        });
        setAudioEnabled(audioTracks.length > 0);
        setVideoEnabled(videoTracks.length > 0);
        publishStream(initialStream);
      }

      await refreshDevices();
      if (!disposed) {
        setIsLoading(false);
      }
    }

    void initializeMedia().catch((mediaError: unknown) => {
      if (!disposed) {
        setError(getMediaErrorMessage(mediaError));
        setIsLoading(false);
      }
    });

    return () => {
      disposed = true;
      if (streamRef.current) {
        stopTracks(streamRef.current);
        streamRef.current = null;
      }
    };
  }, [
    enabled,
    publishStream,
    refreshDevices,
    requestAudioTrack,
    requestVideoTrack,
  ]);

  useEffect(() => {
    const mediaDevices = navigator.mediaDevices;
    if (!mediaDevices?.addEventListener) {
      return;
    }

    const handleDeviceChange = () => {
      void refreshDevices();
    };
    mediaDevices.addEventListener('devicechange', handleDeviceChange);
    return () =>
      mediaDevices.removeEventListener('devicechange', handleDeviceChange);
  }, [refreshDevices]);

  const toggleAudio = useCallback(async () => {
    const nextEnabled = !audioEnabledRef.current;
    let tracks = streamRef.current?.getAudioTracks() ?? [];
    if (nextEnabled && tracks.length === 0) {
      try {
        const track = await requestAudioTrack(selectedAudioDeviceId || undefined);
        replaceTrack('audio', track);
        tracks = [track];
        await refreshDevices();
      } catch (mediaError) {
        setError(`No se pudo activar el micrófono. ${getMediaErrorMessage(mediaError)}`);
        return;
      }
    }

    tracks.forEach((track) => {
      track.enabled = nextEnabled;
    });
    audioEnabledRef.current = nextEnabled;
    setAudioEnabled(nextEnabled);
  }, [refreshDevices, replaceTrack, requestAudioTrack, selectedAudioDeviceId]);

  const toggleVideo = useCallback(async () => {
    const nextEnabled = !videoEnabledRef.current;
    let tracks = streamRef.current?.getVideoTracks() ?? [];
    if (nextEnabled && tracks.length === 0) {
      try {
        const track = await requestVideoTrack(selectedVideoDeviceId || undefined);
        replaceTrack('video', track);
        tracks = [track];
        await refreshDevices();
      } catch (mediaError) {
        setError(`No se pudo activar la cámara. ${getMediaErrorMessage(mediaError)}`);
        return;
      }
    }

    tracks.forEach((track) => {
      track.enabled = nextEnabled;
    });
    videoEnabledRef.current = nextEnabled;
    setVideoEnabled(nextEnabled);
  }, [refreshDevices, replaceTrack, requestVideoTrack, selectedVideoDeviceId]);

  const selectAudioDevice = useCallback(
    async (deviceId: string) => {
      if (!deviceId || deviceId === selectedAudioDeviceId) {
        return;
      }

      try {
        const track = await requestAudioTrack(deviceId);
        replaceTrack('audio', track);
        setSelectedAudioDeviceId(deviceId);
        setError(null);
        await refreshDevices();
      } catch (mediaError) {
        setError(`No se pudo cambiar el micrófono. ${getMediaErrorMessage(mediaError)}`);
      }
    },
    [refreshDevices, replaceTrack, requestAudioTrack, selectedAudioDeviceId],
  );

  const selectVideoDevice = useCallback(
    async (deviceId: string) => {
      if (!deviceId || deviceId === selectedVideoDeviceId) {
        return;
      }

      try {
        const track = await requestVideoTrack(deviceId);
        replaceTrack('video', track);
        setSelectedVideoDeviceId(deviceId);
        setError(null);
        await refreshDevices();
      } catch (mediaError) {
        setError(`No se pudo cambiar la cámara. ${getMediaErrorMessage(mediaError)}`);
      }
    },
    [refreshDevices, replaceTrack, requestVideoTrack, selectedVideoDeviceId],
  );

  const stop = useCallback(() => {
    if (streamRef.current) {
      stopTracks(streamRef.current);
    }
    publishStream(null);
    audioEnabledRef.current = false;
    videoEnabledRef.current = false;
    setAudioEnabled(false);
    setVideoEnabled(false);
  }, [publishStream]);

  return {
    stream,
    isLoading,
    error,
    audioEnabled,
    videoEnabled,
    audioDevices,
    videoDevices,
    selectedAudioDeviceId,
    selectedVideoDeviceId,
    toggleAudio,
    toggleVideo,
    selectAudioDevice,
    selectVideoDevice,
    stop,
  };
}

function stopTracks(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop());
}

function getMediaErrorMessage(error: unknown): string {
  if (!(error instanceof DOMException)) {
    return error instanceof Error ? error.message : 'Revisa los permisos del navegador.';
  }

  if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
    return 'Permite el acceso al dispositivo en la configuración del navegador.';
  }
  if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') {
    return 'No se encontró un dispositivo compatible.';
  }
  if (error.name === 'NotReadableError') {
    return 'El dispositivo está siendo utilizado por otra aplicación.';
  }

  return 'Revisa los permisos y la conexión del dispositivo.';
}
