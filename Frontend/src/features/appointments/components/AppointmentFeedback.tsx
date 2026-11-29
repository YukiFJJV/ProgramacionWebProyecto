import type { ReactNode } from 'react';

interface AppointmentFeedbackProps {
  children: ReactNode;
  tone?: 'error' | 'success' | 'info';
}

const toneClasses = {
  error: 'bg-error-container text-on-error-container',
  success: 'bg-primary-fixed text-on-primary-fixed',
  info: 'bg-surface-container text-on-surface-variant',
};

export function AppointmentFeedback({
  children,
  tone = 'error',
}: AppointmentFeedbackProps) {
  return (
    <p
      className={`rounded-lg px-4 py-3 text-sm ${toneClasses[tone]}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </p>
  );
}
