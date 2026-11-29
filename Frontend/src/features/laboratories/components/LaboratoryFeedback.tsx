interface LaboratoryFeedbackProps {
  children: string;
  tone?: 'error' | 'success';
}

export function LaboratoryFeedback({
  children,
  tone = 'error',
}: LaboratoryFeedbackProps) {
  const styles =
    tone === 'error'
      ? 'bg-error-container text-on-error-container'
      : 'bg-primary-fixed text-on-primary-fixed';

  return (
    <p
      className={`rounded-lg px-4 py-3 text-sm ${styles}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </p>
  );
}
