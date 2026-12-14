import type { ReactNode } from 'react';
import styles from './AccountPlate.module.css';

const RIBBON_CLASSES = [styles.ribbon0, styles.ribbon1, styles.ribbon2, styles.ribbon3];

interface AccountPlateProps {
  id: string;
  name: string;
  // Creation order, oldest first: an account keeps the same ribbon color on every screen.
  ribbonIndex: number;
  aside: ReactNode;
}

export function AccountPlate({ id, name, ribbonIndex, aside }: AccountPlateProps) {
  const ribbonClass = RIBBON_CLASSES[ribbonIndex % RIBBON_CLASSES.length];

  return (
    <div className={`${styles.plate} ${ribbonClass}`}>
      <h3 id={id} className={styles.name}>
        {name}
      </h3>
      {aside}
    </div>
  );
}
