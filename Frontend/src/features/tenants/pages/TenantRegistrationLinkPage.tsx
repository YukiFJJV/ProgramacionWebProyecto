import { Link, useParams } from 'react-router-dom';
import {
  TenantFeedback,
  TenantRegistrationLinkLookupForm,
  TenantRegistrationLinkStatus,
} from '../components';
import { useTenantRegistrationLink } from '../hooks/useTenantRegistrationLink';

const linkTokenPattern = /^psylink\.[a-z0-9-]{1,53}[a-z0-9]{10}\.com$/;

export function TenantRegistrationLinkPage() {
  const { linkToken } = useParams<{ linkToken: string }>();
  const hasToken = linkToken !== undefined;
  const validToken = linkToken && linkTokenPattern.test(linkToken) ? linkToken : '';
  const { data, error, isLoading } = useTenantRegistrationLink(validToken);

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background">
      <div className="mx-auto max-w-[720px]">
        <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/login">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver al inicio
        </Link>
        <section className="space-y-6 rounded-2xl bg-surface-container-lowest p-6 shadow-sm sm:p-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Verificación pública
            </p>
            <h1 className="mt-2 font-editorial text-4xl tracking-tight">
              Estado del código de registro
            </h1>
            <p className="mt-3 text-sm leading-6 text-on-surface-variant">
              Esta página confirma la vigencia del código; no crea una cuenta.
            </p>
          </div>
          {!hasToken && <TenantRegistrationLinkLookupForm />}
          {hasToken && !validToken && (
            <TenantFeedback tone="error">
              El código no cumple el formato esperado.
            </TenantFeedback>
          )}
          {isLoading && (
            <p aria-live="polite" className="text-sm text-on-surface-variant">
              Consultando código…
            </p>
          )}
          {error && <TenantFeedback tone="error">{error}</TenantFeedback>}
          {data && <TenantRegistrationLinkStatus link={data} />}
          {hasToken && (
            <Link
              className="inline-flex rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              to="/tenants/registration-links"
            >
              Consultar otro código
            </Link>
          )}
        </section>
      </div>
    </main>
  );
}
