import { useEffect, useRef, useState, type FormEvent } from 'react';
import { purchaseFormSchema, type Account, type PurchaseFormValues } from '../../types/finance';
import { fieldAria } from '../../utils/fieldAria';
import { categoryOptionsForAccount } from '../../utils/purchaseForm';
import { Button } from '../Button';
import { Field } from '../Field';
import { ForeignKeySelect, type ForeignKeyOption } from '../ForeignKeySelect';
import styles from './PurchaseForm.module.css';

type FormField = keyof PurchaseFormValues;
type FieldErrors = Partial<Record<FormField, string>>;

const FORM_FIELDS: readonly FormField[] = [
  'accountId',
  'categoryId',
  'purchaseName',
  'price',
  'purchasedAt',
  'comments'
];

function isFormField(value: PropertyKey | undefined): value is FormField {
  return FORM_FIELDS.some((field) => {
    return field === value;
  });
}

interface PurchaseFormProps {
  id: string;
  initialValues: PurchaseFormValues;
  accounts: Account[];
  submitLabel: string;
  isSaving: boolean;
  focusAmount: boolean;
  expandDetails: boolean;
  onSubmit: (values: PurchaseFormValues) => void;
  onCancel: () => void;
}

// Amount first, then what it was, account, category. Date and comments default sensibly and sit behind a disclosure.
export function PurchaseForm({
  id,
  initialValues,
  accounts,
  submitLabel,
  isSaving,
  focusAmount,
  expandDetails,
  onSubmit,
  onCancel
}: PurchaseFormProps) {
  const [values, setValues] = useState<PurchaseFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [detailsOpen, setDetailsOpen] = useState(expandDetails);
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusAmount) {
      amountRef.current?.focus();
    }
  }, [focusAmount]);

  const accountOptions: ForeignKeyOption[] = accounts.map((account) => {
    return { value: account.id, label: account.name };
  });
  const selectedAccount = accounts.find((account) => {
    return account.id === values.accountId;
  });
  const categoryOptions: ForeignKeyOption[] = (selectedAccount?.categories ?? []).map((assignment) => {
    return { value: assignment.categoryId, label: assignment.categoryName };
  });

  function updateField(field: FormField, value: string) {
    setValues((current) => {
      if (field !== 'accountId') {
        return { ...current, [field]: value };
      }

      const nextAccount = accounts.find((account) => {
        return account.id === value;
      });
      const allowed = categoryOptionsForAccount(nextAccount);
      const categoryStillAssigned = allowed.some((option) => {
        return option.value === current.categoryId;
      });

      return {
        ...current,
        accountId: value,
        categoryId: categoryStillAssigned ? current.categoryId : ''
      };
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = purchaseFormSchema.safeParse(values);

    if (!parsed.success) {
      const errors: FieldErrors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (isFormField(field) && errors[field] === undefined) {
          errors[field] = issue.message;
        }
      }

      if (errors.purchasedAt !== undefined || errors.comments !== undefined) {
        setDetailsOpen(true);
      }

      setFieldErrors(errors);

      return;
    }

    setFieldErrors({});
    onSubmit(parsed.data);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field id={`${id}-price`} label="Amount" error={fieldErrors.price}>
        <input
          ref={amountRef}
          id={`${id}-price`}
          name="price"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          data-autofocus={focusAmount ? '' : undefined}
          className={styles.amount}
          value={values.price}
          disabled={isSaving}
          {...fieldAria(`${id}-price`, fieldErrors.price)}
          onChange={(event) => {
            updateField('price', event.target.value);
          }}
        />
      </Field>

      <Field id={`${id}-name`} label="What was it" error={fieldErrors.purchaseName}>
        <input
          id={`${id}-name`}
          name="purchaseName"
          type="text"
          autoComplete="off"
          value={values.purchaseName}
          disabled={isSaving}
          {...fieldAria(`${id}-name`, fieldErrors.purchaseName)}
          onChange={(event) => {
            updateField('purchaseName', event.target.value);
          }}
        />
      </Field>

      <ForeignKeySelect
        id={`${id}-account`}
        label="Account"
        value={values.accountId}
        options={accountOptions}
        disabled={isSaving}
        error={fieldErrors.accountId}
        onChange={(value) => {
          updateField('accountId', value);
        }}
      />

      <ForeignKeySelect
        id={`${id}-category`}
        label="Category"
        value={values.categoryId}
        options={categoryOptions}
        disabled={isSaving}
        error={fieldErrors.categoryId}
        onChange={(value) => {
          updateField('categoryId', value);
        }}
      />

      <details
        className={styles.details}
        open={detailsOpen}
        onToggle={(event) => {
          setDetailsOpen(event.currentTarget.open);
        }}
      >
        <summary className={styles.summary}>Date and comments</summary>
        <div className={styles.detailsBody}>
          <Field id={`${id}-date`} label="When" error={fieldErrors.purchasedAt}>
            <input
              id={`${id}-date`}
              name="purchasedAt"
              type="datetime-local"
              value={values.purchasedAt}
              disabled={isSaving}
              {...fieldAria(`${id}-date`, fieldErrors.purchasedAt)}
              onChange={(event) => {
                updateField('purchasedAt', event.target.value);
              }}
            />
          </Field>

          <Field id={`${id}-comments`} label="Comments (optional)" error={fieldErrors.comments}>
            <textarea
              id={`${id}-comments`}
              name="comments"
              rows={2}
              value={values.comments}
              disabled={isSaving}
              {...fieldAria(`${id}-comments`, fieldErrors.comments)}
              onChange={(event) => {
                updateField('comments', event.target.value);
              }}
            />
          </Field>
        </div>
      </details>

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
