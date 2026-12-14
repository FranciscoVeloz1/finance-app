import type { ReactNode } from 'react';
import styles from './Tag.module.css';

export type TagTone = 'current' | 'open' | 'closed' | 'new';

interface TagProps {
  tone: TagTone;
  children: ReactNode;
}

// A small stamped state word. The word carries the meaning; the tint only supports it.
export function Tag({ tone, children }: TagProps) {
  return <span className={`${styles.tag} ${styles[tone]}`}>{children}</span>;
}
