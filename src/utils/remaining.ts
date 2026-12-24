import type { Prediction } from '../types/finance';
import { absoluteAmount, formatAmount, isNegativeAmount } from './money';

export type RemainingTone = 'figure' | 'overspent';

export interface RemainingDescription {
  text: string;
  tone: RemainingTone;
}

// "Actual, what remains" = budget minus purchases.
export function describeRemaining(prediction: Prediction): RemainingDescription {
  if (isNegativeAmount(prediction.actualExpenditure)) {
    return {
      text: `Overspent by ${formatAmount(absoluteAmount(prediction.actualExpenditure))}`,
      tone: 'overspent'
    };
  }

  return { text: formatAmount(prediction.actualExpenditure), tone: 'figure' };
}
