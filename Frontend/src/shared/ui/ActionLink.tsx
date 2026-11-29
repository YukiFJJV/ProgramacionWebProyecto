import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface ActionLinkProps {
  to: string;
  children: ReactNode;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
}

const variantClasses = {
  primary:
    'bg-primary-container text-on-primary hover:bg-primary focus-visible:ring-primary/40',
  secondary:
    'bg-surface-container text-primary hover:bg-surface-container-high focus-visible:ring-primary/30',
  ghost:
    'bg-transparent text-primary hover:bg-surface-container-low focus-visible:ring-primary/30',
};

export function ActionLink({
  to,
  children,
  icon,
  variant = 'primary',
  className = '',
}: ActionLinkProps) {
  return (
    <Link
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${variantClasses[variant]} ${className}`.trim()}
      to={to}
    >
      {icon && (
        <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </Link>
  );
}
