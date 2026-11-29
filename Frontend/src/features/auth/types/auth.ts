export const AUTH_ROLES = [
  'USER',
  'SUPER_ADMIN',
  'ADMIN',
  'PSYCHOLOGIST',
  'PATIENT',
] as const;

export type AuthRole = (typeof AUTH_ROLES)[number];

export function isAuthRole(role: string): role is AuthRole {
  return AUTH_ROLES.some((knownRole) => knownRole === role);
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RoleResponse {
  roleId: string;
  name: string;
}

export interface UserSession {
  userId: string;
  tenantId: string | null;
  email: string;
  firstName: string;
  lastName: string;
  role: RoleResponse;
}

export interface LoginResponse {
  token: string;
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  userId: string;
  role: string;
  tenantId: string | null;
  user: UserSession;
}
