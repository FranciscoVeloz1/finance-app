import { z } from 'zod';
import { ApiError, isUnauthorized, request, type HttpMethod } from './http';
import {
  clearTokens,
  getAccessToken,
  getStoredRefreshToken,
  notifySessionExpired,
  storeTokens,
} from './tokenStore';
import {
  loginResponseSchema,
  meResponseSchema,
  tokensSchema,
  type AuthTokens,
  type AuthUser,
} from '../types/auth';

interface AuthorizedRequestOptions<T> {
  method?: HttpMethod;
  body?: unknown;
  schema: z.ZodType<T>;
}

let refreshInFlight: Promise<AuthTokens> | null = null;

export async function signInWithPassword(email: string, password: string): Promise<AuthUser> {
  const response = await request('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password },
    schema: loginResponseSchema,
  });
  storeTokens(response);

  return response.user;
}

export function revokeRefreshToken(refreshToken: string): Promise<void> {
  return request('/api/v1/auth/logout', {
    method: 'POST',
    body: { refreshToken },
    schema: z.void(),
  });
}

export function refreshSession(): Promise<AuthTokens> {
  if (refreshInFlight === null) {
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null;
    });
  }

  return refreshInFlight;
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const response = await authorizedRequest('/api/v1/auth/me', { schema: meResponseSchema });

  return response.user;
}

export async function authorizedRequest<T>(
  path: string,
  options: AuthorizedRequestOptions<T>,
): Promise<T> {
  try {
    return await request(path, { ...options, token: getAccessToken() });
  } catch (error: unknown) {
    if (!isUnauthorized(error) || getStoredRefreshToken() === null) {
      throw error;
    }

    await refreshSession();

    return request(path, { ...options, token: getAccessToken() });
  }
}

async function performRefresh(): Promise<AuthTokens> {
  const refreshToken = getStoredRefreshToken();

  if (refreshToken === null) {
    throw new ApiError(401, 'UNAUTHORIZED', 'No active session');
  }

  try {
    const tokens = await request('/api/v1/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
      schema: tokensSchema,
    });
    storeTokens(tokens);

    return tokens;
  } catch (error: unknown) {
    if (isUnauthorized(error)) {
      clearTokens();
      notifySessionExpired();
    }

    throw error;
  }
}
