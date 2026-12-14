import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';
import styles from './RequireSession.module.css';

export function RequireSession({ children }: { children: ReactNode }) {
  const { status } = useSession();

  if (status === 'loading') {
    return (
      <div className={styles.loading} role="status">
        Restoring your session…
      </div>
    );
  }

  if (status === 'anonymous') {
    return <Navigate to="/sign-in" replace />;
  }

  return children;
}
