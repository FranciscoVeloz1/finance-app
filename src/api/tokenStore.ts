import type { AuthTokens } from '../types/auth';

const REFRESH_TOKEN_KEY = 'finance:refresh:v1';

export const SESSION_EXPIRED_EVENT = 'finance:session-expired';

let accessTokenInMemory: string | null = null;

export function getAccessToken(): string | null {
  return accessTokenInMemory;
}

export function getStoredRefreshToken(): string | null {
  try {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    // Storage blocked by the browser: treat as no stored session.
    return null;
  }
}

export function storeTokens(tokens: AuthTokens): void {
  accessTokenInMemory = tokens.accessToken;

  try {
    sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  } catch {
    // Storage blocked: the session lasts only while this page stays loaded.
    return;
  }
}

export function clearTokens(): void {
  accessTokenInMemory = null;

  try {
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // Nothing was persisted, so there is nothing to remove.
    return;
  }
}

export function notifySessionExpired(): void {
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}
