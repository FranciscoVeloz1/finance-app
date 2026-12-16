// Accepts up to ten whole digits and two decimals, matching DECIMAL(12, 2) with a non-negative sign.
export const amountPattern = /^\d{1,10}(\.\d{1,2})?$/;

// Display only. Amounts are never summed as binary floats; sums will use integer cents.
export function formatAmount(value: string): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(value));
}

export function isNegativeAmount(value: string): boolean {
  return value.trim().startsWith('-');
}

export function absoluteAmount(value: string): string {
  return value.trim().replace(/^-/, '');
}

function toCents(value: string): number {
  const negative = value.trim().startsWith('-');
  const unsigned = value.trim().replace(/^-/, '');
  const [whole = '0', fraction = ''] = unsigned.split('.');
  const frac = `${fraction}00`.slice(0, 2);
  const cents = Number(whole) * 100 + Number(frac);

  return negative ? -cents : cents;
}

function fromCents(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(cents);
  const whole = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, '0');

  return `${sign}${whole}.${fraction}`;
}

// Sum decimal strings in integer cents so the confirm total does not drift.
export function sumAmounts(values: readonly string[]): string {
  const cents = values.reduce((total, value) => {
    return total + toCents(value);
  }, 0);

  return fromCents(cents);
}

export function subtractAmounts(minuend: string, subtrahend: string): string {
  return fromCents(toCents(minuend) - toCents(subtrahend));
}
