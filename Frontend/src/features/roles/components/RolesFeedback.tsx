interface RolesFeedbackProps {
  children: string;
}

export function RolesFeedback({ children }: RolesFeedbackProps) {
  return (
    <p
      className="rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container"
      role="alert"
    >
      {children}
    </p>
  );
}
