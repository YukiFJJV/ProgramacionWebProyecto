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

interface AuthContextValue {
  isAuthenticated: boolean;
  role: AuthRole | null;
  user: UserSession | null;
  signIn: (response: LoginResponse) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const accessTokenRef = useRef<string | null>(null);

  const signOut = useCallback(() => {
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
