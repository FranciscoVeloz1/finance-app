import { useState, type FormEvent } from 'react';
import { accountFormSchema, type AccountFormValues } from '../../types/finance';
import { fieldAria } from '../../utils/fieldAria';
import { Button } from '../Button';
import { Field } from '../Field';
import { ForeignKeySelect, type ForeignKeyOption } from '../ForeignKeySelect';
import styles from './AccountForm.module.css';

type FormField = keyof AccountFormValues;
type FieldErrors = Partial<Record<FormField, string>>;

const FORM_FIELDS: readonly FormField[] = ['periodId', 'name', 'balance', 'accountLimit'];

function isFormField(value: PropertyKey | undefined): value is FormField {
  return FORM_FIELDS.some((field) => {
    return field === value;
  });
}

interface AccountFormProps {
  id: string;
  initialValues: AccountFormValues;
  periodOptions: ForeignKeyOption[];
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (values: AccountFormValues) => void;
  onCancel: () => void;
}

export function AccountForm({
  id,
  initialValues,
  periodOptions,
  submitLabel,
  isSaving,
  onSubmit,
  onCancel
}: AccountFormProps) {
  const [values, setValues] = useState<AccountFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function updateField(field: FormField, value: string) {
    setValues((current) => {
      return { ...current, [field]: value };
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = accountFormSchema.safeParse(values);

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
      <Field id={`${id}-name`} label="Name" error={fieldErrors.name}>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="off"
          value={values.name}
          disabled={isSaving}
          {...fieldAria(`${id}-name`, fieldErrors.name)}
          onChange={(event) => {
            updateField('name', event.target.value);
          }}
        />
      </Field>

      <div className={styles.row}>
        <Field id={`${id}-balance`} label="Balance" error={fieldErrors.balance}>
          <input
            id={`${id}-balance`}
            name="balance"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className={styles.amount}
            value={values.balance}
            disabled={isSaving}
            {...fieldAria(`${id}-balance`, fieldErrors.balance)}
            onChange={(event) => {
              updateField('balance', event.target.value);
            }}
          />
        </Field>

        <Field id={`${id}-limit`} label="Limit" error={fieldErrors.accountLimit}>
          <input
            id={`${id}-limit`}
            name="accountLimit"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className={styles.amount}
            value={values.accountLimit}
            disabled={isSaving}
            {...fieldAria(`${id}-limit`, fieldErrors.accountLimit)}
            onChange={(event) => {
              updateField('accountLimit', event.target.value);
            }}
          />
        </Field>
      </div>

      <ForeignKeySelect
        id={`${id}-period`}
        label="Period"
        value={values.periodId}
        options={periodOptions}
        disabled={isSaving}
        error={fieldErrors.periodId}
        onChange={(value) => {
          updateField('periodId', value);
        }}
      />

      <div className={styles.actions}>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
