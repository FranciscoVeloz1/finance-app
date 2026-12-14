import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  fetchCurrentUser,
  refreshSession,
  revokeRefreshToken,
  signInWithPassword,
} from '../api/authClient';
import { SESSION_EXPIRED_EVENT, clearTokens, getStoredRefreshToken } from '../api/tokenStore';
import type { AuthUser } from '../types/auth';

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous';

export interface SessionValue {
  status: SessionStatus;
  user: AuthUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}

interface SessionState {
  status: SessionStatus;
  user: AuthUser | null;
}

const ANONYMOUS: SessionState = { status: 'anonymous', user: null };

export function useSessionController(): SessionValue {
  const queryClient = useQueryClient();
  const [state, setState] = useState<SessionState>({ status: 'loading', user: null });

  useEffect(() => {
    let active = true;

    async function restore(): Promise<void> {
      if (getStoredRefreshToken() === null) {
        setState(ANONYMOUS);

        return;
      }

      try {
        await refreshSession();
        const user = await fetchCurrentUser();

        if (active) {
          setState({ status: 'authenticated', user });
        }
      } catch {
        // Any failure to restore means the person signs in again.
        if (active) {
          setState(ANONYMOUS);
        }
      }
    }

    void restore();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleExpired(): void {
      queryClient.clear();
      setState(ANONYMOUS);
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);

    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    };
  }, [queryClient]);

  const signIn = useCallback(async (email: string, password: string): Promise<void> => {
    const user = await signInWithPassword(email, password);
    setState({ status: 'authenticated', user });
  }, []);

  const signOut = useCallback((): void => {
    const refreshToken = getStoredRefreshToken();

    clearTokens();
    queryClient.clear();
    setState(ANONYMOUS);

    if (refreshToken !== null) {
      // Best effort: the local session is already gone; the server token expires on its own if this fails.
      revokeRefreshToken(refreshToken).catch(() => {
        return undefined;
      });
    }
  }, [queryClient]);

  return { status: state.status, user: state.user, signIn, signOut };
}
