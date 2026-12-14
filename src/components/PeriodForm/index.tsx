import { useState, type FormEvent } from 'react';
import { periodFormSchema, type PeriodFormValues } from '../../types/finance';
import { fieldAria } from '../../utils/fieldAria';
import { Button } from '../Button';
import { Field } from '../Field';
import styles from './PeriodForm.module.css';

type FormField = keyof PeriodFormValues;
type FieldErrors = Partial<Record<FormField, string>>;

const FORM_FIELDS: readonly FormField[] = ['periodName', 'reportPeriodBegin', 'reportPeriodEnd', 'periodBudget'];

function isFormField(value: PropertyKey | undefined): value is FormField {
  return FORM_FIELDS.some((field) => {
    return field === value;
  });
}

interface PeriodFormProps {
  initialValues: PeriodFormValues;
  submitLabel: string;
  isSaving: boolean;
  disabled: boolean;
  onSubmit: (values: PeriodFormValues) => void;
}

export function PeriodForm({ initialValues, submitLabel, isSaving, disabled, onSubmit }: PeriodFormProps) {
  const [values, setValues] = useState<PeriodFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function updateField(field: FormField, value: string) {
    setValues((current) => {
      return { ...current, [field]: value };
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = periodFormSchema.safeParse(values);

    if (!parsed.success) {
      const errors: FieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (isFormField(field) && errors[field] === undefined) {
          errors[field] = issue.message;
        }
      }

      setFieldErrors(errors);

      return;
    }

    setFieldErrors({});
    onSubmit(parsed.data);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <fieldset className={styles.fieldset} disabled={disabled || isSaving}>
        <Field id="period-name" label="Name" error={fieldErrors.periodName}>
          <input
            id="period-name"
            name="periodName"
            type="text"
            autoComplete="off"
            value={values.periodName}
            {...fieldAria('period-name', fieldErrors.periodName)}
            onChange={(event) => {
              updateField('periodName', event.target.value);
            }}
          />
        </Field>

        <div className={styles.dates}>
          <Field id="period-begin" label="Starts" error={fieldErrors.reportPeriodBegin}>
            <input
              id="period-begin"
              name="reportPeriodBegin"
              type="datetime-local"
              value={values.reportPeriodBegin}
              {...fieldAria('period-begin', fieldErrors.reportPeriodBegin)}
              onChange={(event) => {
                updateField('reportPeriodBegin', event.target.value);
              }}
            />
          </Field>

          <Field id="period-end" label="Ends" error={fieldErrors.reportPeriodEnd}>
            <input
              id="period-end"
              name="reportPeriodEnd"
              type="datetime-local"
              value={values.reportPeriodEnd}
              {...fieldAria('period-end', fieldErrors.reportPeriodEnd)}
              onChange={(event) => {
                updateField('reportPeriodEnd', event.target.value);
              }}
            />
          </Field>
        </div>

        <Field id="period-budget" label="Budget" error={fieldErrors.periodBudget}>
          <input
            id="period-budget"
            name="periodBudget"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className={styles.amount}
            value={values.periodBudget}
            {...fieldAria('period-budget', fieldErrors.periodBudget)}
            onChange={(event) => {
              updateField('periodBudget', event.target.value);
            }}
          />
        </Field>
      </fieldset>

      {!disabled && (
        <Button type="submit" block disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </Button>
      )}
    </form>
  );
}
