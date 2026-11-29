import type { UserSession } from '../types/auth';
import { SurfaceCard } from '../../../shared/ui/SurfaceCard';
import { StatusPill } from '../../../shared/ui/StatusPill';

interface DashboardProfileCardProps {
  user: UserSession;
  portalName: string;
}

export function DashboardProfileCard({
  user,
  portalName,
}: DashboardProfileCardProps) {
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  return (
    <SurfaceCard className="relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8">
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-primary-fixed/60 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative">
        <StatusPill>Sesión activa</StatusPill>
        <h2 className="mt-5 font-editorial text-[26px] font-medium text-on-surface">
          Tu cuenta
        </h2>
        <p className="mt-1 text-sm text-on-surface-variant">
          Información de la sesión actual.
        </p>
      </div>
      <div className="relative mt-8 rounded-xl bg-surface-container-low p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-on-surface">
              {user.firstName} {user.lastName}
            </p>
            <p className="mt-0.5 break-all text-xs leading-5 text-on-surface-variant">
              {user.email}
            </p>
          </div>
        </div>
        <p className="mt-4 border-t border-outline-variant/50 pt-3 text-xs font-semibold text-primary">
          {portalName}
        </p>
      </div>
    </SurfaceCard>
  );
}
