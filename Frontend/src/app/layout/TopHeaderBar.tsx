import { Link } from 'react-router-dom';
import type { ReactNode, RefObject } from 'react';
import type { UserSession } from '../../features/auth/types/auth';
import type { RoleLayoutConfig } from '../config/roleLayoutConfig';
import { ActionLink } from '../../shared/ui/ActionLink';

interface TopHeaderBarProps {
  user: UserSession;
  config: RoleLayoutConfig;
  search: string;
  onSearchChange: (value: string) => void;
  onToggleMobileMenu: () => void;
  mobileMenuOpen: boolean;
  onSignOut: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  rightSlot?: ReactNode;
}

export function TopHeaderBar({
  user,
  config,
  search,
  onSearchChange,
  onToggleMobileMenu,
  mobileMenuOpen,
  onSignOut,
  searchInputRef,
  rightSlot,
}: TopHeaderBarProps) {
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-20 border-b border-outline-variant/40 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1600px] items-center gap-3 px-3 sm:px-5 lg:px-6">
        <button
          aria-controls="app-navigation"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Cerrar navegación' : 'Abrir navegación'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:hidden"
          onClick={onToggleMobileMenu}
          type="button"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            menu
          </span>
        </button>

        <Link
          aria-label="PsyLink, ir al inicio"
          className="flex shrink-0 items-center gap-2.5"
          to="/session"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-primary">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              spa
            </span>
          </span>
          <span className="font-editorial text-[25px] font-medium tracking-tight text-primary">
            PsyLink
          </span>
        </Link>

        <div className="hidden min-w-0 flex-1 items-center gap-3 pl-3 lg:flex">
          <span className="truncate rounded-full bg-surface-container-high px-3 py-1.5 text-[11px] font-semibold text-primary">
            {config.portalName}
          </span>
          <label className="flex h-11 min-w-40 max-w-[360px] flex-1 items-center gap-2 rounded-full bg-surface px-4 text-on-surface-variant ring-1 ring-transparent transition focus-within:ring-primary/25">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              search
            </span>
            <span className="sr-only">Buscar en tu navegación</span>
            <input
              className="min-w-0 flex-1 bg-transparent text-sm text-on-surface outline-none placeholder:text-outline"
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar en tu espacio"
              ref={searchInputRef}
              type="search"
              value={search}
            />
            <kbd className="hidden rounded-md bg-white/70 px-1.5 py-0.5 text-[10px] text-outline xl:inline">
              Ctrl K
            </kbd>
          </label>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <ActionLink
            className="hidden sm:inline-flex"
            icon={config.headerAction.icon}
            to={config.headerAction.path}
            variant="secondary"
          >
            {config.headerAction.label}
          </ActionLink>
          {rightSlot}
          <Link
            aria-label={`Abrir mi perfil de ${user.firstName} ${user.lastName}`}
            className="hidden items-center gap-2 border-l border-outline-variant/60 pl-3 cursor-pointer rounded-lg transition-colors hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:flex"
            to={
              user.role.name === 'PSYCHOLOGIST'
                ? '/psychologists/me'
                : user.role.name === 'USER' || user.role.name === 'PATIENT'
                  ? '/my-profile'
                  : '/session'
            }
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary">
              {initials}
            </span>
            <span className="hidden max-w-32 truncate text-sm font-semibold text-on-surface xl:block">
              {user.firstName}
            </span>
          </Link>
          <button
            aria-label="Cerrar sesión"
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            onClick={onSignOut}
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
