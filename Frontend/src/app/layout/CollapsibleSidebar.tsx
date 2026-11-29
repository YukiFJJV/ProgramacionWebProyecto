import type { ReactNode } from 'react';
import type { RoleLayoutConfig, RoleNavigationGroup } from '../config/roleLayoutConfig';
import { SidebarNavGroup } from './SidebarNavGroup';

interface CollapsibleSidebarProps {
  config: RoleLayoutConfig;
  groups: RoleNavigationGroup[];
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapsed: () => void;
  footerSlot?: ReactNode;
}

export function CollapsibleSidebar({
  config,
  groups,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onToggleCollapsed,
  footerSlot,
}: CollapsibleSidebarProps) {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Cerrar navegación"
          className="fixed inset-x-0 bottom-0 top-20 z-30 bg-on-surface/25 lg:hidden"
          onClick={onCloseMobile}
          type="button"
        />
      )}
      <aside
        aria-label="Navegación principal"
        id="app-navigation"
        className={[
          'fixed bottom-0 left-0 top-20 z-40 flex flex-col border-r border-outline-variant/50 bg-surface-container-low transition-[width,transform] duration-200 ease-out',
          collapsed ? 'w-72 lg:w-20' : 'w-72',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        <div className={`p-3 ${collapsed ? 'lg:px-2' : 'px-4'}`}>
          <div
            className={`flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm ${
              collapsed ? 'lg:justify-center lg:p-2' : ''
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary">
              <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
                spa
              </span>
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-on-surface">
                  {config.workspaceTitle}
                </p>
                <p className="mt-0.5 truncate text-[11px] leading-4 text-on-surface-variant">
                  {config.workspaceDescription}
                </p>
              </div>
            )}
          </div>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
          {groups.length > 0 ? (
            groups.map((group) => (
              <SidebarNavGroup
                key={group.label}
                collapsed={collapsed}
                group={group}
                onNavigate={onCloseMobile}
              />
            ))
          ) : (
            <p className="px-3 py-4 text-xs leading-5 text-on-surface-variant">
              No hay accesos que coincidan con la búsqueda.
            </p>
          )}
        </nav>

        <footer className="border-t border-outline-variant/50 p-3">
          {footerSlot}
          {!collapsed && (
            <p className="mb-3 px-2 text-[11px] leading-5 text-on-surface-variant">
              Los accesos visibles corresponden a tu rol en PsyLink.
            </p>
          )}
          <button
            aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
            aria-expanded={!collapsed}
            className={`hidden min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:flex ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            onClick={onToggleCollapsed}
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {collapsed ? 'keyboard_double_arrow_right' : 'keyboard_double_arrow_left'}
            </span>
            {!collapsed && <span>Contraer menú</span>}
          </button>
        </footer>
      </aside>
    </>
  );
}
