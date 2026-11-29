import { NavLink } from 'react-router-dom';
import type { RoleNavigationGroup } from '../config/roleLayoutConfig';

interface SidebarNavGroupProps {
  group: RoleNavigationGroup;
  collapsed: boolean;
  onNavigate: () => void;
}

export function SidebarNavGroup({
  group,
  collapsed,
  onNavigate,
}: SidebarNavGroupProps) {
  if (group.items.length === 0) {
    return null;
  }

  return (
    <section className="mb-6">
      {!collapsed && (
        <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-outline">
          {group.label}
        </h2>
      )}
      <ul className="space-y-1">
        {group.items.map((item) => (
          <li key={item.path}>
            <NavLink
              aria-label={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                [
                  'group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-primary',
                  collapsed ? 'justify-center' : '',
                ].join(' ')
              }
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              to={item.path}
            >
              <span
                className="material-symbols-outlined shrink-0 text-[20px]"
                aria-hidden="true"
              >
                {item.icon}
              </span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
