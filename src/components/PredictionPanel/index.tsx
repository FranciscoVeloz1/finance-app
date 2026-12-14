import { useState, type FormEvent } from 'react';
import { predictionFormSchema, type Period, type PredictionFormValues } from '../../types/finance';
import { fieldAria } from '../../utils/fieldAria';
import { Button } from '../Button';
import { Field } from '../Field';
import { Notice } from '../Notice';
import { Panel } from '../Panel';
import styles from './PredictionPanel.module.css';

interface PredictionPanelProps {
  period: Period;
  disabled: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  saved: boolean;
  onSubmit: (values: PredictionFormValues) => void;
}

export function PredictionPanel({ period, disabled, isSaving, errorMessage, saved, onSubmit }: PredictionPanelProps) {
  const prediction = period.prediction;
  const [expectedInput, setExpectedInput] = useState(prediction?.expectedExpenditure ?? '');
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = predictionFormSchema.safeParse({ expectedExpenditure: expectedInput });

    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Check the amount.');

      return;
    }

    setFieldError(undefined);
    onSubmit(parsed.data);
  }

  return (
    <Panel id="prediction" title="Expected spending">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Field id="expected-expenditure" label="Amount you expect to spend" error={fieldError}>
          <input
            id="expected-expenditure"
            name="expectedExpenditure"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className={styles.amount}
            value={expectedInput}
            disabled={disabled || isSaving}
            {...fieldAria('expected-expenditure', fieldError)}
            onChange={(event) => {
              setExpectedInput(event.target.value);
            }}
          />
        </Field>

        {!disabled && (
          <Button type="submit" block disabled={isSaving}>
            {isSaving ? 'Saving…' : prediction === null ? 'Set expected' : 'Update expected'}
          </Button>
        )}
      </form>

      {errorMessage !== null && (
        <Notice tone="error" label="Error" role="alert">
          {errorMessage}
        </Notice>
      )}

      {saved && errorMessage === null && (
        <Notice tone="success" label="Saved" role="status">
          Expected spending saved.
        </Notice>
      )}
    </Panel>
  );
}
