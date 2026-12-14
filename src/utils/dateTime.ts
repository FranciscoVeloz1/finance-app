function pad(value: number): string {
  return String(value).padStart(2, '0');
}

// Converts an API instant to the local value a datetime-local input expects.
export function toLocalInputValue(isoDateTime: string): string {
  const date = new Date(isoDateTime);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Converts a datetime-local value back to a timezone-aware ISO instant for the API.
export function fromLocalInputValue(localValue: string): string {
  return new Date(localValue).toISOString();
}

export function buildNewPeriodValues(now: Date = new Date()): { reportPeriodBegin: string; reportPeriodEnd: string } {
  const end = new Date(now);
  end.setMonth(end.getMonth() + 1);

  return {
    reportPeriodBegin: toLocalInputValue(now.toISOString()),
    reportPeriodEnd: toLocalInputValue(end.toISOString())
  };
}

export function formatPeriodRange(beginIso: string, endIso: string): string {
  const formatter = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  return `${formatter.format(new Date(beginIso))} – ${formatter.format(new Date(endIso))}`;
}

// Short form for list rows: no year, so a meta line stays on one line on a phone.
export function formatShortDateTime(isoDateTime: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(isoDateTime));
}
