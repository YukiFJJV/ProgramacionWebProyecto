import type { ReactNode } from 'react';

type StatusTone = 'primary' | 'secondary' | 'neutral';

interface StatusPillProps {
  children: ReactNode;
  tone?: StatusTone;
  pulse?: boolean;
}

const toneClasses: Record<StatusTone, string> = {
  primary: 'bg-primary-fixed text-on-primary-fixed',
  secondary: 'bg-secondary-fixed text-on-secondary-fixed',
  neutral: 'bg-surface-container text-on-surface-variant',
};

export function StatusPill({
  children,
  tone = 'primary',
  pulse = false,
}: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] ${toneClasses[tone]}`}
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        {pulse && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
        )}
        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
      </span>
      {children}
    </span>
  );
}
