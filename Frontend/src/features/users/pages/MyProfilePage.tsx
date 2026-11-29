import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { getMyProfile, updateMyProfile } from '../api/usersApi';
import { FeedbackMessage } from '../components/FeedbackMessage';
import { MyProfileForm } from '../components/MyProfileForm';
import type {
  MyProfileResponseDto,
  MyProfileUpdateRequestDto,
} from '../types/users';

export function MyProfilePage() {
  const { role } = useAuth();
  const [profile, setProfile] = useState<MyProfileResponseDto | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadProfile = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const result = await getMyProfile(signal);
      setProfile(result);
    } catch (requestError) {
      if (signal?.aborted) return;
      setLoadError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo cargar tu perfil.',
      );
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadProfile(controller.signal);
    return () => controller.abort();
  }, [loadProfile]);

  async function handleSubmit(request: MyProfileUpdateRequestDto) {
    setIsSaving(true);
    setUpdateError(null);
    try {
      const result = await updateMyProfile(request);
      setProfile(result);
      return result;
    } catch (requestError) {
      setUpdateError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo actualizar tu perfil.',
      );
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[900px] space-y-7">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          to="/session"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver al inicio
        </Link>
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Cuenta personal
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Mi perfil
          </h1>
        </header>
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando perfil…
          </p>
        )}
        {loadError && <FeedbackMessage tone="error">{loadError}</FeedbackMessage>}
        {profile && (
          <MyProfileForm
            error={updateError}
            isLoading={isSaving}
            isPatient={role === 'PATIENT'}
            onSubmit={handleSubmit}
            profile={profile}
          />
        )}
      </div>
    </main>
  );
}
