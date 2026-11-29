import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-outline">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 font-editorial text-[26px] font-medium leading-tight text-on-surface sm:text-[30px]">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
