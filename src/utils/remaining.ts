import type { Prediction } from '../types/finance';
import { absoluteAmount, formatAmount, isNegativeAmount } from './money';

export type RemainingTone = 'figure' | 'overspent' | 'note';

export interface RemainingDescription {
  text: string;
  tone: RemainingTone;
}

// "Actual, what remains" = budget minus purchases. Only known once a prediction exists.
export function describeRemaining(prediction: Prediction | null): RemainingDescription {
  if (prediction === null) {
    return { text: 'Set expected spending to see what remains.', tone: 'note' };
  }

  if (isNegativeAmount(prediction.actualExpenditure)) {
    return {
      text: `Overspent by ${formatAmount(absoluteAmount(prediction.actualExpenditure))}`,
      tone: 'overspent'
    };
  }

  return { text: formatAmount(prediction.actualExpenditure), tone: 'figure' };
}
