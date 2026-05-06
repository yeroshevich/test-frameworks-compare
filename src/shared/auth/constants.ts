export const AUTH_CREDENTIALS = {
  login: 'demo',
  password: 'demo123',
} as const;

/** Ключ в `localStorage`, чтобы сессия была доступна и во вкладках, открытых из приложения (метрики E2E). */
export const AUTH_SESSION_KEY = 'erpTest_auth_session';

export const AUTH_SESSION_ACTIVE_VALUE = 'active';
