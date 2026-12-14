import { Link } from 'react-router-dom';
import type { Period } from '../../types/finance';
import { formatPeriodRange } from '../../utils/dateTime';
import { formatAmount } from '../../utils/money';
import { describeRemaining, type RemainingTone } from '../../utils/remaining';
import { Tag } from '../Tag';
import styles from './PeriodListItem.module.css';

const REMAINING_CLASS: Record<RemainingTone, string> = {
  figure: styles.remainingFigure,
  overspent: styles.remainingOverspent,
  note: styles.remainingNote
};

export function PeriodListItem({ period }: { period: Period }) {
  const remaining = describeRemaining(period.prediction);
  const remainingValue = remaining.tone === 'note' ? 'Not set' : remaining.text;

  return (
    <Link className={styles.item} to={`/periods/${period.id}`}>
      <span className={styles.top}>
        <span className={styles.name}>{period.periodName}</span>
        <Tag tone={period.archived ? 'closed' : 'open'}>{period.archived ? 'Closed' : 'Open'}</Tag>
      </span>
      <span className={styles.range}>{formatPeriodRange(period.reportPeriodBegin, period.reportPeriodEnd)}</span>
      <span className={styles.figures}>
        <span className={styles.cell}>
          <span className={styles.label}>Budget</span>
          <span className={styles.value}>{formatAmount(period.periodBudget)}</span>
        </span>
        <span className={`${styles.cell} ${REMAINING_CLASS[remaining.tone]}`}>
          <span className={styles.label}>Remaining</span>
          <span className={styles.value}>{remainingValue}</span>
        </span>
      </span>
    </Link>
  );
}
