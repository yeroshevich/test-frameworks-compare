import { AUTH_SESSION_ACTIVE_VALUE, AUTH_SESSION_KEY } from './constants';

export function readAuthSession(): boolean {
  return localStorage.getItem(AUTH_SESSION_KEY) === AUTH_SESSION_ACTIVE_VALUE;
}

export function persistAuthSession(): void {
  localStorage.setItem(AUTH_SESSION_KEY, AUTH_SESSION_ACTIVE_VALUE);
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_SESSION_KEY);
}
