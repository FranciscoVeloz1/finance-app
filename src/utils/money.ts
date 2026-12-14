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
