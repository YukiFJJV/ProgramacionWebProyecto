export interface PhoneNumberResponseDto {
  phoneId: string;
  phoneNumber: string;
}

export interface RoleResponseDto {
  roleId: string;
  name: string;
}

export interface UserResponseDto {
  userId: string;
  tenantId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: PhoneNumberResponseDto | null;
  phones: PhoneNumberResponseDto[];
  role: RoleResponseDto;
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

export interface UserCreateRequestDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
  phoneNumbers?: string[] | null;
  roleId?: string | null;
  linkToken?: string | null;
}

export interface AssignUserTenantRequestDto {
  tenantId: string;
}

export interface UserUpdateRequestDto {
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  roleId?: string | null;
  birthDate?: string | null;
  active?: boolean | null;
  specialtyId?: string | null;
  licenseNumber?: string | null;
}

export interface MyProfileResponseDto {
  email: string;
  firstName: string;
  lastName: string;
  birthDate: string | null;
}

export interface MyProfileUpdateRequestDto {
  email?: string;
  firstName?: string;
  lastName?: string;
  birthDate?: string;
}

export type UserSortField = 'firstName' | 'lastName' | 'email' | 'role';
export type SortDirection = 'asc' | 'desc';

export interface UserQueryDto {
  search?: string;
  roleId?: string;
  page: number;
  pageSize: number;
  sortBy: UserSortField;
  sortDirection: SortDirection;
}
