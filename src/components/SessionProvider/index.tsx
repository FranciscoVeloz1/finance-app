import type { ReactNode } from 'react';
import { SessionContext } from '../../hooks/useSession';
import { useSessionController } from '../../hooks/useSessionController';

export function SessionProvider({ children }: { children: ReactNode }) {
  const session = useSessionController();

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
