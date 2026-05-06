import { useContext } from 'react';
import { AuthContext } from './authContext';
import type { AuthContextValue } from './types';

export function useAuth(): AuthContextValue {
  const contextValue = useContext(AuthContext);
  if (!contextValue) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return contextValue;
}
