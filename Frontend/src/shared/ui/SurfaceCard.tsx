import type { HTMLAttributes, ReactNode } from 'react';

type SurfaceVariant = 'default' | 'muted' | 'soft';

interface SurfaceCardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  variant?: SurfaceVariant;
}

const surfaceClasses: Record<SurfaceVariant, string> = {
  default: 'bg-surface-container-lowest shadow-sm',
  muted: 'bg-surface-container-low shadow-none',
  soft: 'bg-surface-container shadow-none',
};

export function SurfaceCard({
  children,
  className = '',
  variant = 'default',
  ...props
}: SurfaceCardProps) {
  return (
    <section
      className={`rounded-2xl ${surfaceClasses[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </section>
  );
}
