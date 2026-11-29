import { apiRequest, ApiError } from '../../../shared/api/httpClient';
import type { LoginRequest, LoginResponse } from '../types/auth';

export async function login(request: LoginRequest): Promise<LoginResponse> {
  const response = await apiRequest<unknown>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(request),
  });

  if (!isLoginResponse(response)) {
    throw new ApiError('El servidor devolvió una respuesta de inicio de sesión inválida.');
  }

  return response;
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;
  const user = response.user;
  if (typeof user !== 'object' || user === null) {
    return false;
  }

  const sessionUser = user as Record<string, unknown>;
  const role = sessionUser.role;
  if (typeof role !== 'object' || role === null) {
    return false;
  }

  const sessionRole = role as Record<string, unknown>;
  return (
    typeof response.token === 'string' &&
    response.token.length > 0 &&
    typeof response.accessToken === 'string' &&
    response.accessToken.length > 0 &&
    typeof response.tokenType === 'string' &&
    typeof response.expiresIn === 'number' &&
    Number.isFinite(response.expiresIn) &&
    typeof response.userId === 'string' &&
    typeof response.role === 'string' &&
    (typeof response.tenantId === 'string' || response.tenantId === null) &&
    typeof sessionUser.userId === 'string' &&
    (typeof sessionUser.tenantId === 'string' || sessionUser.tenantId === null) &&
    typeof sessionUser.email === 'string' &&
    typeof sessionUser.firstName === 'string' &&
    typeof sessionUser.lastName === 'string' &&
    typeof sessionRole.roleId === 'string' &&
    typeof sessionRole.name === 'string'
  );
}
