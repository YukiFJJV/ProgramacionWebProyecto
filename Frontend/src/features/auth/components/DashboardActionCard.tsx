import { Link } from 'react-router-dom';
import type { RoleNavigationItem } from '../../../app/config/roleLayoutConfig';

interface DashboardActionCardProps {
  action: RoleNavigationItem;
}

export function DashboardActionCard({ action }: DashboardActionCardProps) {
  return (
    <Link
      className="group flex min-h-44 flex-col rounded-2xl bg-surface-container-lowest p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-organic focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      to={action.path}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-fixed text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
        <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
          {action.icon}
        </span>
      </span>
      <span className="mt-5 flex items-center justify-between gap-3 font-editorial text-[21px] font-medium leading-tight text-primary">
        {action.label}
        <span className="material-symbols-outlined text-[19px] transition-transform group-hover:translate-x-1" aria-hidden="true">
          arrow_forward
        </span>
      </span>
      {action.description && (
        <span className="mt-2 text-sm leading-5 text-on-surface-variant">
          {action.description}
        </span>
      )}
    </Link>
  );
}
