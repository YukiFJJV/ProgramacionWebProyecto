export interface PhoneNumberResponseDto {
  phoneId: string;
  phoneNumber: string;
}

export interface TenantResponseDto {
  tenantId: string;
  name: string;
  email: string | null;
  rtn: string | null;
  phone: PhoneNumberResponseDto | null;
  active: boolean;
  link_token?: string;
  link_token_valid_from?: string;
  link_token_valid_to?: string;
}

export interface PageResponseDto<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface TenantCreateRequestDto {
  name: string;
  email?: string | null;
  rtn?: string | null;
  phoneNumber?: string | null;
}

export interface TenantUpdateRequestDto {
  name?: string | null;
  email?: string | null;
  rtn?: string | null;
  phoneNumber?: string | null;
  active?: boolean | null;
}

export interface TenantRegistrationLinkRequestDto {
  validFrom: string;
  validTo: string;
}

export interface TenantRegistrationLinkResponseDto {
  tenantId: string;
  tenantName: string;
  link_token: string;
  validFrom: string;
  validTo: string;
  isValid: boolean;
}

export interface TenantRegistrationLinkLookupDto {
  tenantId: string;
  tenantName: string;
  validFrom: string | null;
  validTo: string | null;
  isValid: boolean;
  message?: string | null;
}

export type TenantSortField = 'name' | 'email' | 'rtn' | 'active' | 'tenantId';
export type SortDirection = 'asc' | 'desc';

export interface TenantQueryDto {
  search?: string;
  active?: boolean;
  page: number;
  pageSize: number;
  sortBy: TenantSortField;
  sortDirection: SortDirection;
}
