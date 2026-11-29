import { apiRequest } from '../../../shared/api/httpClient';
import type {
  PageResponseDto,
  TenantCreateRequestDto,
  TenantQueryDto,
  TenantRegistrationLinkLookupDto,
  TenantRegistrationLinkRequestDto,
  TenantRegistrationLinkResponseDto,
  TenantResponseDto,
  TenantUpdateRequestDto,
} from '../types/tenants';

export function getTenants(
  query: TenantQueryDto,
  signal?: AbortSignal,
): Promise<PageResponseDto<TenantResponseDto>> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
  });

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }
  if (query.active !== undefined) {
    searchParams.set('active', String(query.active));
  }

  return apiRequest(`/tenants?${searchParams.toString()}`, { signal });
}

export function getTenant(
  tenantId: string,
  signal?: AbortSignal,
): Promise<TenantResponseDto> {
  return apiRequest(`/tenants/${encodeURIComponent(tenantId)}`, { signal });
}

export function createTenant(
  request: TenantCreateRequestDto,
): Promise<TenantResponseDto> {
  return apiRequest('/tenants', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateTenant(
  tenantId: string,
  request: TenantUpdateRequestDto,
): Promise<TenantResponseDto> {
  return apiRequest(`/tenants/${encodeURIComponent(tenantId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function generateTenantRegistrationLink(
  tenantId: string,
  request: TenantRegistrationLinkRequestDto,
): Promise<TenantRegistrationLinkResponseDto> {
  return apiRequest(
    `/tenants/${encodeURIComponent(tenantId)}/registration-link`,
    {
      method: 'POST',
      body: JSON.stringify(request),
    },
  );
}

export function getTenantRegistrationLink(
  linkToken: string,
  signal?: AbortSignal,
): Promise<TenantRegistrationLinkLookupDto> {
  return apiRequest(
    `/tenants/registration-links/${encodeURIComponent(linkToken)}`,
    { signal },
  );
}
