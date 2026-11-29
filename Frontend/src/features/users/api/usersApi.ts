import { apiRequest } from '../../../shared/api/httpClient';
import type {
  AssignUserTenantRequestDto,
  PageResponseDto,
  UserCreateRequestDto,
  UserQueryDto,
  UserResponseDto,
  UserUpdateRequestDto,
  MyProfileResponseDto,
  MyProfileUpdateRequestDto,
} from '../types/users';

export function getUsers(
  query: UserQueryDto,
  signal?: AbortSignal,
): Promise<PageResponseDto<UserResponseDto>> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
  });

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }
  if (query.roleId) {
    searchParams.set('roleId', query.roleId);
  }

  return apiRequest(`/users?${searchParams.toString()}`, { signal });
}

export function getUser(
  userId: string,
  signal?: AbortSignal,
): Promise<UserResponseDto> {
  return apiRequest(`/users/${encodeURIComponent(userId)}`, { signal });
}

export function createUser(
  request: UserCreateRequestDto,
): Promise<UserResponseDto> {
  return apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateUser(
  userId: string,
  request: UserUpdateRequestDto,
): Promise<UserResponseDto> {
  return apiRequest(`/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function assignUserToTenant(
  userId: string,
  request: AssignUserTenantRequestDto,
): Promise<UserResponseDto> {
  return apiRequest(`/users/${encodeURIComponent(userId)}/tenant`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}

export function getMyProfile(
  signal?: AbortSignal,
): Promise<MyProfileResponseDto> {
  return apiRequest('/users/me', { signal });
}

export function updateMyProfile(
  request: MyProfileUpdateRequestDto,
): Promise<MyProfileResponseDto> {
  return apiRequest('/users/me', {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}
