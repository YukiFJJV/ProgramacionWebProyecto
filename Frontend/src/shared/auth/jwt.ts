const roleClaimUri =
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

export interface JwtClaims {
  sub: string;
  role: string;
  exp: number;
  email?: string;
  tenant_id?: string;
}

export function decodeJwt(token: string): JwtClaims | null {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binaryPayload = atob(paddedBase64);
    const bytes = Uint8Array.from(binaryPayload, (character) =>
      character.charCodeAt(0),
    );
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));

    if (typeof payload !== 'object' || payload === null) {
      return null;
    }

    const claims = payload as Record<string, unknown>;
    const role = claims.role ?? claims[roleClaimUri];

    if (
      typeof claims.sub !== 'string' ||
      typeof role !== 'string' ||
      typeof claims.exp !== 'number' ||
      !Number.isFinite(claims.exp) ||
      (claims.email !== undefined && typeof claims.email !== 'string') ||
      (claims.tenant_id !== undefined && typeof claims.tenant_id !== 'string')
    ) {
      return null;
    }

    return {
      sub: claims.sub,
      role,
      exp: claims.exp,
      ...(typeof claims.email === 'string' && { email: claims.email }),
      ...(typeof claims.tenant_id === 'string' && { tenant_id: claims.tenant_id }),
    };
  } catch {
    return null;
  }
}
