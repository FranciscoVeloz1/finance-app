import { fieldAria } from '../../utils/fieldAria';
import { Field } from '../Field';

export interface ForeignKeyOption {
  value: string;
  label: string;
}

interface ForeignKeySelectProps {
  id: string;
  label: string;
  value: string;
  options: ForeignKeyOption[];
  disabled: boolean;
  error: string | undefined;
  onChange: (value: string) => void;
}

// Native select: the platform already gives keyboard, touch, and screen-reader behavior.
export function ForeignKeySelect({ id, label, value, options, disabled, error, onChange }: ForeignKeySelectProps) {
  return (
    <Field id={id} label={label} error={error}>
      <select
        id={id}
        value={value}
        disabled={disabled}
        {...fieldAria(id, error)}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        <option value="">Choose…</option>
        {options.map((option) => {
          return (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          );
        })}
      </select>
    </Field>
  );
}
