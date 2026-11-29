import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../shared/auth/AuthContext';
import { getRoleNavigationItems, ROLE_LAYOUT_CONFIG } from '../config/roleLayoutConfig';
import type { RoleNavigationGroup } from '../config/roleLayoutConfig';
import { CollapsibleSidebar } from './CollapsibleSidebar';
import { GlobalFooter } from './GlobalFooter';
import { TopHeaderBar } from './TopHeaderBar';

interface AppShellProps {
  children: ReactNode;
  headerRightSlot?: ReactNode;
  sidebarFooterSlot?: ReactNode;
}

function filterNavigation(
  groups: RoleNavigationGroup[],
  search: string,
): RoleNavigationGroup[] {
  const normalizedSearch = search.trim().toLocaleLowerCase();
  if (!normalizedSearch) {
    return groups;
  }

  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLocaleLowerCase().includes(normalizedSearch),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function AppShell({
  children,
  headerRightSlot,
  sidebarFooterSlot,
}: AppShellProps) {
  const { role, user, signOut } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function focusNavigationSearch(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLocaleLowerCase() === 'k' &&
        window.matchMedia('(min-width: 1024px)').matches
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', focusNavigationSearch);
    return () => window.removeEventListener('keydown', focusNavigationSearch);
  }, []);

  const config = role ? ROLE_LAYOUT_CONFIG[role] : null;
  const filteredGroups = useMemo(
    () => (config ? filterNavigation(config.navigation, search) : []),
    [config, search],
  );

  if (!user || !config) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <TopHeaderBar
        config={config}
        onSearchChange={setSearch}
        onSignOut={signOut}
        onToggleMobileMenu={() => setIsMobileOpen((open) => !open)}
        mobileMenuOpen={isMobileOpen}
        rightSlot={headerRightSlot}
        search={search}
        searchInputRef={searchInputRef}
        user={user}
      />
      <CollapsibleSidebar
        collapsed={isCollapsed && !isMobileOpen}
        config={config}
        groups={filteredGroups}
        mobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onToggleCollapsed={() => setIsCollapsed((collapsed) => !collapsed)}
        footerSlot={sidebarFooterSlot}
      />
      <div
        className={`min-h-screen pt-20 transition-[padding] duration-200 ${
          isCollapsed ? 'lg:pl-20' : 'lg:pl-72'
        }`}
      >
        <div id="app-shell-content">{children}</div>
        <GlobalFooter />
      </div>
    </div>
  );
}

export { getRoleNavigationItems };
