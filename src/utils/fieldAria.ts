// Shared accessibility wiring for a control inside <Field>: the error text lives at `${id}-error`.
export function fieldAria(
  id: string,
  error: string | undefined
): { 'aria-invalid': boolean; 'aria-describedby': string | undefined } {
  return {
    'aria-invalid': error !== undefined,
    'aria-describedby': error !== undefined ? `${id}-error` : undefined
  };
}
