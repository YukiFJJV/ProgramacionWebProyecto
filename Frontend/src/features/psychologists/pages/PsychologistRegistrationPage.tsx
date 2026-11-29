import { Link } from 'react-router-dom';
import { PsychologistRegistrationForm } from '../components';

export function PsychologistRegistrationPage() {
  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[900px] space-y-7">
        <header>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            to="/psychologists"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_back
            </span>
            Volver al directorio
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Administración de la empresa
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Registrar psicólogo
          </h1>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">
            Se creará una cuenta profesional asociada a tu empresa o a la
            empresa que selecciones.
          </p>
        </header>
        <section className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-9">
          <PsychologistRegistrationForm />
        </section>
      </div>
    </main>
  );
}
