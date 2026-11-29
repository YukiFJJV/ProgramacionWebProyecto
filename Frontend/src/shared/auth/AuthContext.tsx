import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { registerAccessTokenProvider } from '../api/httpClient';
import { isAuthRole } from '../../features/auth/types/auth';
import type {
  AuthRole,
  LoginResponse,
  UserSession,
} from '../../features/auth/types/auth';
import { useSessionExpiry } from '../hooks/useSessionExpiry';
import { decodeJwt } from './jwt';

interface AuthSession {
  expiresAt: number;
  role: AuthRole;
  user: UserSession;
}

interface StoredAuthSession {
  accessToken: string;
  user: UserSession;
}

interface AuthContextValue {
  isAuthenticated: boolean;
  role: AuthRole | null;
  user: UserSession | null;
  signIn: (response: LoginResponse) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const storedSessionKey = 'psylink.auth-session';

function isStoredAuthSession(value: unknown): value is StoredAuthSession {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const stored = value as Record<string, unknown>;
  const user = stored.user;
  if (typeof stored.accessToken !== 'string' || typeof user !== 'object' || user === null) {
    return false;
  }

  const sessionUser = user as Record<string, unknown>;
  const role = sessionUser.role;
  if (typeof role !== 'object' || role === null) {
    return false;
  }

  const sessionRole = role as Record<string, unknown>;
  return (
    typeof sessionUser.userId === 'string' &&
    (typeof sessionUser.tenantId === 'string' || sessionUser.tenantId === null) &&
    typeof sessionUser.email === 'string' &&
    typeof sessionUser.firstName === 'string' &&
    typeof sessionUser.lastName === 'string' &&
    typeof sessionRole.roleId === 'string' &&
    typeof sessionRole.name === 'string'
  );
}

function clearStoredSession() {
  try {
    window.sessionStorage.removeItem(storedSessionKey);
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }
}

function readStoredSession(): { accessToken: string; session: AuthSession } | null {
  let serialized: string | null;
  try {
    serialized = window.sessionStorage.getItem(storedSessionKey);
  } catch {
    return null;
  }

  if (!serialized) {
    return null;
  }

  let stored: unknown;
  try {
    stored = JSON.parse(serialized);
  } catch {
    clearStoredSession();
    return null;
  }

  if (!isStoredAuthSession(stored)) {
    clearStoredSession();
    return null;
  }

  const claims = decodeJwt(stored.accessToken);
  if (
    !claims ||
    claims.exp <= Math.floor(Date.now() / 1000) ||
    !isAuthRole(claims.role) ||
    claims.sub !== stored.user.userId ||
    claims.role !== stored.user.role.name ||
    claims.email !== stored.user.email ||
    claims.tenant_id !== (stored.user.tenantId ?? undefined)
  ) {
    clearStoredSession();
    return null;
  }

  return {
    accessToken: stored.accessToken,
    session: {
      expiresAt: claims.exp,
      role: claims.role,
      user: stored.user,
    },
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initialSession] = useState(readStoredSession);
  const [session, setSession] = useState<AuthSession | null>(
    initialSession?.session ?? null,
  );
  const accessTokenRef = useRef<string | null>(
    initialSession?.accessToken ?? null,
  );

  const signOut = useCallback(() => {
    clearStoredSession();
    accessTokenRef.current = null;
    setSession(null);
  }, []);

  const signIn = useCallback((response: LoginResponse) => {
    const claims = decodeJwt(response.accessToken);
    if (!claims || claims.exp <= Math.floor(Date.now() / 1000)) {
      throw new Error('El token recibido es inválido o ya expiró. Vuelve a iniciar sesión.');
    }

    if (
      !isAuthRole(claims.role) ||
      claims.sub !== response.userId ||
      response.user.userId !== response.userId ||
      response.user.tenantId !== response.tenantId ||
      claims.role !== response.role ||
      claims.role !== response.user.role.name ||
      claims.email !== response.user.email ||
      claims.tenant_id !== (response.tenantId ?? undefined)
    ) {
      throw new Error('La identidad del token no coincide con la respuesta del servidor.');
    }

    const storedSession: StoredAuthSession = {
      accessToken: response.accessToken,
      user: response.user,
    };

    try {
      window.sessionStorage.setItem(
        storedSessionKey,
        JSON.stringify(storedSession),
      );
    } catch {
      throw new Error(
        'No se pudo guardar la sesión en este navegador. Revisa la configuración de privacidad e inténtalo de nuevo.',
      );
    }

    accessTokenRef.current = response.accessToken;
    setSession({
      expiresAt: claims.exp,
      role: claims.role,
      user: response.user,
    });
  }, []);

  useEffect(
    () =>
      registerAccessTokenProvider(() => {
        if (
          !session ||
          session.expiresAt <= Math.floor(Date.now() / 1000)
        ) {
          return null;
        }

        return accessTokenRef.current;
      }),
    [session],
  );

  useSessionExpiry(session?.expiresAt ?? null, signOut);

  const value = useMemo<AuthContextValue>(
    () => ({
      get isAuthenticated() {
        return session !== null && session.expiresAt > Math.floor(Date.now() / 1000);
      },
      role: session?.role ?? null,
      user: session?.user ?? null,
      signIn,
      signOut,
    }),
    [session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.');
  }

  return context;
}
