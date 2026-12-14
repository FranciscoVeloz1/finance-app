import type { ReactNode } from 'react';
import styles from './Notice.module.css';

export type NoticeTone = 'notice' | 'alert' | 'error' | 'success';

interface NoticeProps {
  tone: NoticeTone;
  label: string;
  role: 'status' | 'alert';
  children: ReactNode;
}

// A stamped label cell plus a message cell. The label names the state, so color is never the only signal.
export function Notice({ tone, label, role, children }: NoticeProps) {
  return (
    <div role={role} className={`${styles.notice} ${styles[tone]}`}>
      <strong className={styles.label}>{label}</strong>
      <p className={styles.text}>{children}</p>
    </div>
  );
}
