import { createContext, useContext } from 'react';
import type { SessionValue } from './useSessionController';

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const session = useContext(SessionContext);

  if (session === null) {
    throw new Error('useSession must be used inside SessionProvider.');
  }

  return session;
}
