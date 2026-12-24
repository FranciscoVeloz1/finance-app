import { useEasedAmount } from '../../hooks/useEasedAmount';
import type { Period } from '../../types/finance';
import { absoluteAmount, formatAmount, isNegativeAmount, subtractAmounts } from '../../utils/money';
import { describeRemaining, type RemainingTone } from '../../utils/remaining';
import styles from './RemainingBox.module.css';

const BOX_TONE_CLASS: Record<RemainingTone, string> = {
  figure: styles.figureBox,
  overspent: styles.overspentBox
};

interface RemainingBoxProps {
  period: Period;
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
export function RemainingBox({ period }: RemainingBoxProps) {
  const remaining = describeRemaining(period.prediction);
  const eased = useEasedAmount(period.prediction.actualExpenditure);
  const legend = 'What remains';
  const text = remaining.tone === 'figure' && eased !== undefined ? formatAmount(eased) : remaining.text;
  const spent = subtractAmounts(period.periodBudget, period.prediction.actualExpenditure);
  const expectedLeft = expectedLeftCopy(subtractAmounts(period.prediction.expectedExpenditure, spent));

  let amountClass = text.length > 11 ? styles.figureLong : styles.figure;

  if (remaining.tone === 'overspent') {
    amountClass = styles.overspent;
  }

  return (
    <section className={`${styles.box} ${BOX_TONE_CLASS[remaining.tone]}`} aria-label={legend}>
      <p className={styles.legend}>{legend}</p>
      <p className={amountClass}>{text}</p>
      <dl className={styles.segments}>
        <div className={styles.segment}>
          <dt className={styles.segmentLabel}>Spent</dt>
          <dd className={styles.segmentValue}>{formatAmount(spent)}</dd>
        </div>
        <div className={`${styles.segment} ${expectedLeft.over ? styles.overSegment : styles.actualSegment}`}>
          <dt className={styles.segmentLabel}>{expectedLeft.label}</dt>
          <dd className={styles.segmentValue}>{expectedLeft.value}</dd>
        </div>
        <div className={styles.segment}>
          <dt className={styles.segmentLabel}>Budget</dt>
          <dd className={styles.segmentValue}>{formatAmount(period.periodBudget)}</dd>
        </div>
        <div className={`${styles.segment} ${styles.planSegment}`}>
          <dt className={styles.segmentLabel}>Expected</dt>
          <dd className={styles.segmentValue}>{formatAmount(period.prediction.expectedExpenditure)}</dd>
        </div>
      </dl>
    </section>
  );
}
