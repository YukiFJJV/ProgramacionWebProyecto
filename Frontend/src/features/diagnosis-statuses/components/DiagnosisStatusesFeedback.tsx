interface DiagnosisStatusesFeedbackProps {
  children: string;
}

export function DiagnosisStatusesFeedback({
  children,
}: DiagnosisStatusesFeedbackProps) {
  return (
    <p
      className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container"
      role="alert"
    >
      {children}
    </p>
  );
}
