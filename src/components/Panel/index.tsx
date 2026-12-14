import type { ReactNode } from 'react';
import styles from './Panel.module.css';

interface PanelProps {
  id: string;
  title: string;
  // A page's only panel can carry the page's h1. Hidden titles still name the region for assistive tech.
  level?: 1 | 2;
  hideTitle?: boolean;
  children: ReactNode;
}

// A printed section: a sage title bar over a ruled white body. Rows inside are lines, never nested cards.
export function Panel({ id, title, level = 2, hideTitle = false, children }: PanelProps) {
  const titleId = `${id}-title`;
  const Heading = level === 1 ? 'h1' : 'h2';

  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <Heading id={titleId} className={hideTitle ? styles.hiddenTitle : styles.title}>
        {title}
      </Heading>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
