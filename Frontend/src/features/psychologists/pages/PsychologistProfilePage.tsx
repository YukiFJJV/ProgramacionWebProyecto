import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import { UpcomingAppointmentsPanel } from '../../appointments/components';
import {
  PsychologistAvailability,
  PsychologistFeedback,
  PsychologistScheduleForm,
  PsychologistSchedules,
} from '../components';
import { usePsychologistProfile } from '../hooks/usePsychologistProfile';
import { usePsychologistSchedules } from '../hooks/usePsychologistSchedules';

interface PsychologistProfilePageProps {
  currentUser?: boolean;
}

export function PsychologistProfilePage({
  currentUser = false,
}: PsychologistProfilePageProps) {
  const { psychologistId } = useParams();
  const navigate = useNavigate();
  const { role, user } = useAuth();
  const profileId = currentUser ? undefined : psychologistId;
  const profile = usePsychologistProfile(profileId);
  const scheduleState = usePsychologistSchedules(
    profile.data?.psychologistId ?? null,
  );

  const canManageSchedule =
    role === 'ADMIN' ||
    role === 'SUPER_ADMIN' ||
    (role === 'PSYCHOLOGIST' &&
      profile.data?.user.userId === user?.userId);
  const appointmentsRole =
    role === 'ADMIN' || role === 'SUPER_ADMIN'
      ? role
      : role === 'PSYCHOLOGIST' && currentUser
        ? role
        : null;

  if (profile.isLoading) {
    return (
      <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
        <p aria-live="polite" className="mx-auto max-w-[1000px] text-sm text-on-surface-variant">
          Cargando perfil…
        </p>
      </main>
    );
  }

  if (profile.error || !profile.data) {
    return (
      <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
        <div className="mx-auto max-w-[1000px] space-y-4">
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/psychologists"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_back
            </span>
            Volver al directorio
          </Link>
          <PsychologistFeedback>
            {profile.error ?? 'No se encontró el perfil solicitado.'}
          </PsychologistFeedback>
          <button
            className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            onClick={profile.reload}
            type="button"
          >
            Reintentar
          </button>
        </div>
      </main>
    );
  }

  const psychologist = profile.data;
  const fullName =
    `${psychologist.user.firstName} ${psychologist.user.lastName}`.trim();

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[1000px] space-y-7">
        <header>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/psychologists"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_back
            </span>
            Volver al directorio
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {currentUser ? 'Perfil profesional' : 'Directorio profesional'}
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            {fullName || 'Psicólogo'}
          </h1>
        </header>

        <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary">
              <span
                className="material-symbols-outlined text-[28px]"
                aria-hidden="true"
              >
                psychology
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-on-surface">
                {psychologist.specialty.specialtyName}
              </p>
              <p className="mt-1 text-sm text-on-surface-variant">
                Licencia profesional: {psychologist.licenseNumber}
              </p>
              {psychologist.biography && (
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-on-surface-variant">
                  {psychologist.biography}
                </p>
              )}
              {role === 'SUPER_ADMIN' && (
                <p className="mt-4 break-all text-xs text-outline">
                  ID del perfil: {psychologist.psychologistId}
                </p>
              )}
            </div>
          </div>
          {(role === 'ADMIN' || role === 'SUPER_ADMIN') && (
            <Link
              className="mt-5 inline-flex rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to={`/users/assign-tenant?userId=${encodeURIComponent(psychologist.user.userId)}`}
            >
              Asignar a una empresa
            </Link>
          )}
        </section>

        {canManageSchedule && (
          <PsychologistScheduleForm
            onCreated={scheduleState.reload}
            psychologistId={psychologist.psychologistId}
          />
        )}

        <PsychologistSchedules
          error={scheduleState.error}
          isLoading={scheduleState.isLoading}
          schedules={scheduleState.data}
          onEdit={canManageSchedule
            ? (schedule) => {
                const weekDayNames: Record<string, string> = {
                  MONDAY: 'Monday',
                  TUESDAY: 'Tuesday',
                  WEDNESDAY: 'Wednesday',
                  THURSDAY: 'Thursday',
                  FRIDAY: 'Friday',
                  SATURDAY: 'Saturday',
                  SUNDAY: 'Sunday',
                };
                const params = new URLSearchParams({
                  scheduleId: schedule.scheduleId,
                  weekDay: weekDayNames[schedule.weekDay] ?? 'Monday',
                  startsAt: schedule.startsAt,
                  endsAt: schedule.endsAt,
                });
                navigate(`/schedules?${params.toString()}`);
              }
            : undefined}
        />
        {appointmentsRole && (
          <UpcomingAppointmentsPanel
            psychologistId={psychologist.psychologistId}
            role={appointmentsRole}
            title="Citas agendadas"
          />
        )}
        {role === 'PATIENT' && (
          <PsychologistAvailability psychologistId={psychologist.psychologistId} />
        )}
      </div>
    </main>
  );
}
