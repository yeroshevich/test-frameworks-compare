import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AUTH_CREDENTIALS } from './constants';
import { AuthContext } from './authContext';
import * as authSessionRepository from './authSessionRepository';
import type { AuthContextValue } from './types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    authSessionRepository.readAuthSession(),
  );

  const signIn = useCallback((login: string, password: string) => {
    const isValidPair =
      login === AUTH_CREDENTIALS.login && password === AUTH_CREDENTIALS.password;
    if (isValidPair) {
      authSessionRepository.persistAuthSession();
      setIsAuthenticated(true);
    }
    return isValidPair;
  }, []);

  const signOut = useCallback(() => {
    authSessionRepository.clearAuthSession();
    setIsAuthenticated(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated,
      signIn,
      signOut,
    }),
    [isAuthenticated, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
