import { useState, type FormEvent } from 'react';
import { templateFormSchema, type TemplateFormValues } from '../../types/finance';
import { Button } from '../Button';
import { Field } from '../Field';
import { ForeignKeySelect, type ForeignKeyOption } from '../ForeignKeySelect';
import { fieldAria } from '../../utils/fieldAria';
import styles from './TemplateForm.module.css';

type FieldErrors = Partial<Record<keyof TemplateFormValues, string>>;

interface TemplateFormProps {
  id: string;
  initialValues: TemplateFormValues;
  categoryOptions: ForeignKeyOption[];
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (values: TemplateFormValues) => void;
  onCancel: (() => void) | undefined;
}

export function TemplateForm({
  id,
  initialValues,
  categoryOptions,
  submitLabel,
  isSaving,
  onSubmit,
  onCancel
}: TemplateFormProps) {
  const [values, setValues] = useState<TemplateFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const nameId = `${id}-name`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = templateFormSchema.safeParse(values);

    if (!parsed.success) {
      const errors: FieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if ((field === 'purchaseName' || field === 'categoryId') && errors[field] === undefined) {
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
      <Field id={nameId} label="Purchase name" error={fieldErrors.purchaseName}>
        <input
          id={nameId}
          name="purchaseName"
          type="text"
          autoComplete="off"
          value={values.purchaseName}
          disabled={isSaving}
          {...fieldAria(nameId, fieldErrors.purchaseName)}
          onChange={(event) => {
            setValues((current) => {
              return { ...current, purchaseName: event.target.value };
            });
          }}
        />
      </Field>

      <ForeignKeySelect
        id={`${id}-category`}
        label="Category"
        value={values.categoryId}
        options={categoryOptions}
        disabled={isSaving}
        error={fieldErrors.categoryId}
        onChange={(value) => {
          setValues((current) => {
            return { ...current, categoryId: value };
          });
        }}
      />

      <div className={onCancel !== undefined ? styles.actionsWithCancel : styles.actions}>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </Button>
        {onCancel !== undefined && (
          <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
