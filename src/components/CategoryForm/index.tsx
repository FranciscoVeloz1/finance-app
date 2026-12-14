import { useState, type FormEvent } from 'react';
import { categoryFormSchema, type CategoryFormValues } from '../../types/finance';
import { fieldAria } from '../../utils/fieldAria';
import { Button } from '../Button';
import { Field } from '../Field';
import styles from './CategoryForm.module.css';

interface CategoryFormProps {
  id: string;
  initialName: string;
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (values: CategoryFormValues) => void;
  onCancel: (() => void) | undefined;
}

export function CategoryForm({ id, initialName, submitLabel, isSaving, onSubmit, onCancel }: CategoryFormProps) {
  const [name, setName] = useState(initialName);
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const inputId = `${id}-name`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = categoryFormSchema.safeParse({ categoryName: name });

    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Check the name.');

      return;
    }

    setFieldError(undefined);
    onSubmit(parsed.data);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field id={inputId} label="Name" error={fieldError}>
        <input
          id={inputId}
          name="categoryName"
          type="text"
          autoComplete="off"
          value={name}
          disabled={isSaving}
          {...fieldAria(inputId, fieldError)}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
      </Field>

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
