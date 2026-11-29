import { apiRequest } from '../../../shared/api/httpClient';
import type { RoleResponseDto } from '../types/roles';

export function getAssignableRoles(
  signal?: AbortSignal,
): Promise<RoleResponseDto[]> {
  return apiRequest('/roles', { signal });
}
