import { Link } from 'react-router-dom';
import { useEasedAmount } from '../../hooks/useEasedAmount';
import type { Period } from '../../types/finance';
import { absoluteAmount, formatAmount, isNegativeAmount, subtractAmounts } from '../../utils/money';
import { describeRemaining, type RemainingTone } from '../../utils/remaining';
import styles from './RemainingBox.module.css';

const BOX_TONE_CLASS: Record<RemainingTone, string> = {
  figure: styles.figureBox,
  overspent: styles.overspentBox,
  note: styles.noteBox
};

interface RemainingBoxProps {
  period: Period;
  showSetLink: boolean;
}

function expectedLeftCopy(expectedLeft: string): { label: string; value: string; over: boolean } {
  const over = isNegativeAmount(expectedLeft);

  return {
    label: over ? 'Over expected' : 'Expected left',
    value: formatAmount(over ? absoluteAmount(expectedLeft) : expectedLeft),
    over
  };
}

// The one display-size number in the app, right-aligned like an amount on a statement.
export function RemainingBox({ period, showSetLink }: RemainingBoxProps) {
  const remaining = describeRemaining(period.prediction);
  const eased = useEasedAmount(period.prediction?.actualExpenditure);
  const legend = 'What remains';
  const text = remaining.tone === 'figure' && eased !== undefined ? formatAmount(eased) : remaining.text;
  const spent =
    period.prediction === null ? null : subtractAmounts(period.periodBudget, period.prediction.actualExpenditure);
  const expectedLeft =
    spent === null || period.prediction === null
      ? null
      : expectedLeftCopy(subtractAmounts(period.prediction.expectedExpenditure, spent));

  let amountClass = styles.note;

  if (remaining.tone === 'figure') {
    amountClass = text.length > 11 ? styles.figureLong : styles.figure;
  } else if (remaining.tone === 'overspent') {
    amountClass = styles.overspent;
  }

  return (
    <section className={`${styles.box} ${BOX_TONE_CLASS[remaining.tone]}`} aria-label={legend}>
      <p className={styles.legend}>{legend}</p>
      <p className={amountClass}>{text}</p>
      {remaining.tone === 'note' && showSetLink && (
        <Link className={styles.setLink} to={`/periods/${period.id}`}>
          Set expected spending
        </Link>
      )}
      <dl className={styles.segments}>
        <div className={styles.segment}>
          <dt className={styles.segmentLabel}>Spent</dt>
          <dd className={styles.segmentValue}>{spent === null ? 'Not set' : formatAmount(spent)}</dd>
        </div>
        <div className={`${styles.segment} ${expectedLeft?.over ? styles.overSegment : styles.actualSegment}`}>
          <dt className={styles.segmentLabel}>{expectedLeft?.label ?? 'Expected left'}</dt>
          <dd className={styles.segmentValue}>{expectedLeft?.value ?? 'Not set'}</dd>
        </div>
        <div className={styles.segment}>
          <dt className={styles.segmentLabel}>Budget</dt>
          <dd className={styles.segmentValue}>{formatAmount(period.periodBudget)}</dd>
        </div>
        <div className={`${styles.segment} ${styles.planSegment}`}>
          <dt className={styles.segmentLabel}>Expected</dt>
          <dd className={styles.segmentValue}>
            {period.prediction ? formatAmount(period.prediction.expectedExpenditure) : 'Not set'}
          </dd>
        </div>
      </dl>
    </section>
  );
}
