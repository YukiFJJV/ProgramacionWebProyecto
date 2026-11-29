import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  generateTenantRegistrationLink,
  updateTenant,
} from '../api/tenantsApi';
import {
  TenantFeedback,
  TenantRegistrationLinkForm,
  TenantSummary,
  TenantUpdateForm,
} from '../components';
import { useTenant } from '../hooks/useTenant';
import { useTenantMutation } from '../hooks/useTenantMutation';
import type {
  TenantRegistrationLinkRequestDto,
  TenantRegistrationLinkResponseDto,
  TenantResponseDto,
  TenantUpdateRequestDto,
} from '../types/tenants';
import { useAuth } from '../../../shared/auth/AuthContext';

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function TenantDetailsPage() {
  const { tenantId } = useParams<{ tenantId: string }>();
  const validTenantId = tenantId && guidPattern.test(tenantId) ? tenantId : '';
  const { role, user } = useAuth();
  const { data: loadedTenant, error, isLoading } = useTenant(validTenantId);
  const {
    execute: saveTenant,
    error: updateError,
    isLoading: isSaving,
  } = useTenantMutation(updateTenant);
  const {
    execute: generateLink,
    error: linkError,
    isLoading: isGeneratingLink,
  } = useTenantMutation(generateTenantRegistrationLink);
  const [savedTenant, setSavedTenant] = useState<{
    tenantId: string;
    tenant: TenantResponseDto;
  } | null>(null);
  const tenant =
    savedTenant?.tenantId === validTenantId
      ? savedTenant.tenant
      : loadedTenant;
  const canUpdate = role === 'SUPER_ADMIN';
  const canGenerateLink =
    role === 'SUPER_ADMIN' ||
    (role === 'ADMIN' && user?.tenantId === tenant?.tenantId);

  if (!validTenantId) {
    return <Navigate to="/tenants" replace />;
  }

  async function handleUpdate(request: TenantUpdateRequestDto) {
    const result = await saveTenant(validTenantId, request);
    if (result) {
      setSavedTenant({ tenantId: validTenantId, tenant: result });
    }
    return result;
  }

  async function handleGenerateLink(
    request: TenantRegistrationLinkRequestDto,
  ): Promise<TenantRegistrationLinkResponseDto | null> {
    return generateLink(validTenantId, request);
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[900px] space-y-7">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary" to="/tenants">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          Volver a empresas
        </Link>
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Perfil de empresa
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            {tenant?.name ?? 'Detalle de empresa'}
          </h1>
        </header>
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando empresa…
          </p>
        )}
        {error && <TenantFeedback tone="error">{error}</TenantFeedback>}
        {tenant && (
          <>
            <TenantSummary tenant={tenant} />
            {canUpdate && (
              <TenantUpdateForm
                error={updateError}
                isLoading={isSaving}
                key={tenant.tenantId}
                onSubmit={handleUpdate}
                tenant={tenant}
              />
            )}
            {canGenerateLink && (
              <TenantRegistrationLinkForm
                error={linkError}
                isLoading={isGeneratingLink}
                key={tenant.tenantId}
                onSubmit={handleGenerateLink}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
