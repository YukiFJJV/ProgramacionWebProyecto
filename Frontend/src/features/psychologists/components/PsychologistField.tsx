import type { ReactNode } from 'react';

interface PsychologistFieldProps {
  children: ReactNode;
  htmlFor: string;
  label: string;
  hint?: string;
}

export function PsychologistField({
  children,
  htmlFor,
  label,
  hint,
}: PsychologistFieldProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-on-surface" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-5 text-on-surface-variant">{hint}</p>}
    </div>
  );
}
