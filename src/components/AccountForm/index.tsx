import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  accountFormSchema,
  type AccountFormValues,
  type Category
} from '../../types/finance';
import { fieldAria } from '../../utils/fieldAria';
import { Button } from '../Button';
import { Field } from '../Field';
import { ForeignKeySelect, type ForeignKeyOption } from '../ForeignKeySelect';
import styles from './AccountForm.module.css';

type FormField = 'periodId' | 'name' | 'balance';
type FieldErrors = Partial<Record<FormField, string>> & {
  categoryLimits?: Record<string, string>;
};

const FORM_FIELDS: readonly FormField[] = ['periodId', 'name', 'balance'];

function isFormField(value: PropertyKey | undefined): value is FormField {
  return FORM_FIELDS.some((field) => {
    return field === value;
  });
}

interface CategoryDraft {
  checked: boolean;
  limit: string;
  applyTemplates: boolean;
}

function draftsFromCatalog(catalog: Category[], assigned: AccountFormValues['categories']): Record<string, CategoryDraft> {
  const assignedById = new Map(
    assigned.map((assignment) => {
      return [assignment.categoryId, assignment] as const;
    })
  );
  const drafts: Record<string, CategoryDraft> = {};

  for (const category of catalog) {
    const existing = assignedById.get(category.id);
    drafts[category.id] = {
      checked: existing !== undefined,
      limit: existing?.categoryLimit ?? '',
      applyTemplates: existing?.applyTemplates ?? false
    };
  }

  return drafts;
}

function selectedCategories(drafts: Record<string, CategoryDraft>): AccountFormValues['categories'] {
  return Object.entries(drafts).flatMap(([categoryId, draft]) => {
    if (!draft.checked) {
      return [];
    }

    return [{ categoryId, categoryLimit: draft.limit, applyTemplates: draft.applyTemplates }];
  });
}

interface AccountFormProps {
  id: string;
  initialValues: AccountFormValues;
  catalog: Category[];
  categoryIdsWithTemplates: ReadonlySet<string>;
  alreadyAssignedIds: ReadonlySet<string>;
  periodOptions: ForeignKeyOption[];
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (values: AccountFormValues) => void;
  onCancel: () => void;
}

export function AccountForm({
  id,
  initialValues,
  catalog,
  categoryIdsWithTemplates,
  alreadyAssignedIds,
  periodOptions,
  submitLabel,
  isSaving,
  onSubmit,
  onCancel
}: AccountFormProps) {
  const [values, setValues] = useState<AccountFormValues>(initialValues);
  const [drafts, setDrafts] = useState<Record<string, CategoryDraft>>(() => {
    return draftsFromCatalog(catalog, initialValues.categories);
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function updateField(field: FormField, value: string) {
    setValues((current) => {
      return { ...current, [field]: value };
    });
  }

  function updateDraft(categoryId: string, patch: Partial<CategoryDraft>) {
    setDrafts((current) => {
      const existing = current[categoryId] ?? { checked: false, limit: '', applyTemplates: false };

      return {
        ...current,
        [categoryId]: { ...existing, ...patch }
      };
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = accountFormSchema.safeParse({
      ...values,
      categories: selectedCategories(drafts)
    });

    if (!parsed.success) {
      const errors: FieldErrors = {};
      const categoryLimits: Record<string, string> = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (field === 'categories') {
          const index = issue.path[1];
          const nested = issue.path[2];
          const selected = selectedCategories(drafts);
          const assignment = typeof index === 'number' ? selected[index] : undefined;

          if (
            assignment !== undefined &&
            nested === 'categoryLimit' &&
            categoryLimits[assignment.categoryId] === undefined
          ) {
            categoryLimits[assignment.categoryId] = issue.message;
          }

          continue;
        }

        if (isFormField(field) && errors[field] === undefined) {
          errors[field] = issue.message;
        }
      }

      if (Object.keys(categoryLimits).length > 0) {
        errors.categoryLimits = categoryLimits;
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

      <fieldset className={styles.categories}>
        <legend className={styles.legend}>Categories</legend>
        {catalog.length === 0 ? (
          <p className={styles.hint}>
            Create a category first. Limits live on the categories you assign here.{' '}
            <Link to="/categories">Go to categories</Link>
          </p>
        ) : (
          <ul className={styles.categoryList}>
            {catalog.map((category) => {
              const draft = drafts[category.id] ?? { checked: false, limit: '', applyTemplates: false };
              const checkboxId = `${id}-category-${category.id}`;
              const limitId = `${id}-limit-${category.id}`;
              const templatesId = `${id}-templates-${category.id}`;
              const limitError = fieldErrors.categoryLimits?.[category.id];
              const showTemplates =
                draft.checked &&
                categoryIdsWithTemplates.has(category.id) &&
                !alreadyAssignedIds.has(category.id);

              return (
                <li key={category.id} className={styles.categoryItem}>
                  <label className={styles.categoryToggle} htmlFor={checkboxId}>
                    <input
                      id={checkboxId}
                      type="checkbox"
                      checked={draft.checked}
                      disabled={isSaving}
                      onChange={(event) => {
                        updateDraft(category.id, {
                          checked: event.target.checked,
                          applyTemplates: event.target.checked ? draft.applyTemplates : false
                        });
                      }}
                    />
                    <span>{category.categoryName}</span>
                  </label>
                  {draft.checked && (
                    <Field id={limitId} label="Limit" error={limitError}>
                      <input
                        id={limitId}
                        name={`categoryLimit-${category.id}`}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        className={styles.amount}
                        value={draft.limit}
                        disabled={isSaving}
                        {...fieldAria(limitId, limitError)}
                        onChange={(event) => {
                          updateDraft(category.id, { limit: event.target.value });
                        }}
                      />
                    </Field>
                  )}
                  {showTemplates && (
                    <label className={styles.categoryToggle} htmlFor={templatesId}>
                      <input
                        id={templatesId}
                        type="checkbox"
                        checked={draft.applyTemplates}
                        disabled={isSaving}
                        onChange={(event) => {
                          updateDraft(category.id, { applyTemplates: event.target.checked });
                        }}
                      />
                      <span>Add purchase templates</span>
                    </label>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>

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
