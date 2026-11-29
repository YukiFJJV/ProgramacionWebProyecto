import type { AuthRole, UserSession } from '../types/auth';
import { ROLE_LAYOUT_CONFIG } from '../../../app/config/roleLayoutConfig';
import { ActionLink } from '../../../shared/ui/ActionLink';
import { SectionHeader } from '../../../shared/ui/SectionHeader';
import { StatusPill } from '../../../shared/ui/StatusPill';
import { SurfaceCard } from '../../../shared/ui/SurfaceCard';
import { UpcomingAppointmentsPanel } from '../../appointments/components';
import { DashboardActionCard } from './DashboardActionCard';
import { DashboardProfileCard } from './DashboardProfileCard';

interface SessionDashboardProps {
  role: AuthRole;
  user: UserSession;
}

export function SessionDashboard({ role, user }: SessionDashboardProps) {
  const config = ROLE_LAYOUT_CONFIG[role];
  const featuredActions = config.navigation
    .flatMap((group) => group.items)
    .filter((navigationItem) => navigationItem.featured)
    .slice(0, 3);
  const appointmentRole =
    role === 'PATIENT' ||
    role === 'PSYCHOLOGIST' ||
    role === 'ADMIN' ||
    role === 'SUPER_ADMIN'
      ? role
      : null;

  return (
    <main className="bg-background text-on-surface" aria-labelledby="dashboard-title">
      <div className="mx-auto max-w-[1240px] space-y-9">
        <section className="grid gap-5 lg:grid-cols-12">
          <div className="relative isolate flex min-h-[310px] flex-col items-start justify-center overflow-hidden rounded-2xl bg-surface-container-lowest p-7 shadow-sm sm:p-10 lg:col-span-8">
            <div
              className="pointer-events-none absolute -right-8 -top-20 -z-10 h-72 w-72 rounded-full bg-primary-fixed/70 blur-3xl"
              aria-hidden="true"
            />
            <StatusPill>{config.portalBadge}</StatusPill>
            <p className="mt-7 text-sm font-semibold text-primary">
              {config.portalName}
            </p>
            <h1
              className="mt-2 font-editorial text-[34px] font-normal leading-tight tracking-[-0.02em] text-on-surface sm:text-[48px]"
              id="dashboard-title"
            >
              Hola, {user.firstName}.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-on-surface-variant sm:text-base">
              {config.welcomeMessage}
            </p>
            <ActionLink
              className="mt-7"
              icon={config.headerAction.icon}
              to={config.headerAction.path}
            >
              {config.headerAction.label}
            </ActionLink>
          </div>
          <div className="lg:col-span-4">
            <DashboardProfileCard portalName={config.portalName} user={user} />
          </div>
        </section>

        {appointmentRole && (
          <UpcomingAppointmentsPanel role={appointmentRole} />
        )}

        <section>
          <SectionHeader
            description="Accesos a las herramientas disponibles para tu rol."
            eyebrow="Tu espacio"
            title="¿Qué necesitas hacer?"
          />
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featuredActions.map((action) => (
              <DashboardActionCard action={action} key={action.path} />
            ))}
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-12">
          <SurfaceCard className="p-6 sm:p-8 lg:col-span-7">
            <SectionHeader
              description="Las secciones del menú corresponden a las funciones permitidas para tu cuenta."
              eyebrow="Navegación por rol"
              title={config.workspaceTitle}
            />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {config.navigation
                .filter((group) => group.items.some((item) => !item.featured))
                .map((group) => (
                  <div
                    className="rounded-xl bg-surface-container-low p-4"
                    key={group.label}
                  >
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-outline">
                      {group.label}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-on-surface">
                      {group.items
                        .filter((item) => !item.featured)
                        .map((item) => item.label)
                        .join(' · ')}
                    </p>
                  </div>
                ))}
            </div>
          </SurfaceCard>

          <SurfaceCard
            className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5"
            variant="muted"
          >
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-tertiary-fixed text-on-tertiary-fixed">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  lock
                </span>
              </span>
              <h2 className="mt-5 font-editorial text-[25px] font-medium text-on-surface">
                Un espacio para tu trabajo
              </h2>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                PsyLink muestra únicamente las herramientas asociadas a tu rol.
                Los datos y las acciones se validan en los servicios de la
                aplicación.
              </p>
            </div>
            <div className="mt-6 border-t border-outline-variant/50 pt-5">
              <StatusPill tone="neutral">Acceso basado en permisos</StatusPill>
            </div>
          </SurfaceCard>
        </section>
      </div>
    </main>
  );
}
