import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error inesperado al renderizar PsyLink.', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-on-surface">
          <section
            aria-labelledby="app-error-title"
            className="w-full max-w-lg rounded-2xl bg-surface-container-lowest p-8 text-center shadow-organic"
            role="alert"
          >
            <h1
              className="font-editorial text-3xl tracking-tight"
              id="app-error-title"
            >
              Disculpa, ocurrió un error inesperado.
            </h1>
            <p className="mt-3 text-sm leading-6 text-on-surface-variant">
              Tu sesión sigue activa. Puedes intentar cargar la vista nuevamente.
            </p>
            <button
              className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container"
              onClick={() => this.setState({ hasError: false })}
              type="button"
            >
              Intentar de nuevo
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
