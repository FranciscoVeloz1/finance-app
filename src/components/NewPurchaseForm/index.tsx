import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../Notice';
import type { ForeignKeyOption } from '../ForeignKeySelect';
import { PurchaseForm } from '../PurchaseForm';
import { useAccounts } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { useCreatePurchase } from '../../hooks/usePurchases';
import type { Account, Category, Period } from '../../types/finance';
import { describeRequestError } from '../../utils/describeRequestError';
import { markJustLogged } from '../../utils/justLogged';
import { saveLastPurchaseChoice } from '../../utils/lastPurchaseChoice';
import { newPurchaseFormValues, toPurchasePayload } from '../../utils/purchaseForm';
import styles from './NewPurchaseForm.module.css';

interface NewPurchaseFormProps {
  period: Period;
  onDone: () => void;
}

export function NewPurchaseForm({ period, onDone }: NewPurchaseFormProps) {
  const accountsQuery = useAccounts(period.id);
  const categoriesQuery = useCategories();

  if (accountsQuery.isError || categoriesQuery.isError) {
    return (
      <Notice tone="error" label="Error" role="alert">
        {describeRequestError(accountsQuery.error ?? categoriesQuery.error, 'Could not load the form. Try again.')}
      </Notice>
    );
  }

  if (!accountsQuery.isSuccess || !categoriesQuery.isSuccess) {
    return (
      <p role="status" className={styles.status}>
        Loading…
      </p>
    );
  }

  if (accountsQuery.data.length === 0) {
    return (
      <p className={styles.hint}>
        Add an account to this period first. <Link to={`/periods/${period.id}`} onClick={onDone}>Open the period</Link>
      </p>
    );
  }

  if (categoriesQuery.data.length === 0) {
    return (
      <p className={styles.hint}>
        Create a category first. <Link to="/categories" onClick={onDone}>Go to categories</Link>
      </p>
    );
  }

  return <NewPurchaseFormBody accounts={accountsQuery.data} categories={categoriesQuery.data} onDone={onDone} />;
}

interface NewPurchaseFormBodyProps {
  accounts: Account[];
  categories: Category[];
  onDone: () => void;
}

function NewPurchaseFormBody({ accounts, categories, onDone }: NewPurchaseFormBodyProps) {
  const createMutation = useCreatePurchase();
  const accountOptions: ForeignKeyOption[] = accounts.map((account) => {
    return { value: account.id, label: account.name };
  });
  const categoryOptions: ForeignKeyOption[] = categories.map((category) => {
    return { value: category.id, label: category.categoryName };
  });
  const [draft] = useState(() => {
    return newPurchaseFormValues(accountOptions, categoryOptions);
  });

  return (
    <div className={styles.body}>
      <PurchaseForm
        id="new-purchase-dialog"
        initialValues={draft}
        accountOptions={accountOptions}
        categoryOptions={categoryOptions}
        submitLabel="Save purchase"
        isSaving={createMutation.isPending}
        focusAmount
        expandDetails={false}
        onSubmit={(values) => {
          createMutation.mutate(toPurchasePayload(values), {
            onSuccess: (purchase) => {
              saveLastPurchaseChoice({ accountId: values.accountId, categoryId: values.categoryId });
              markJustLogged(purchase.id);
              onDone();
            }
          });
        }}
        onCancel={onDone}
      />

      {createMutation.isError && (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(createMutation.error, 'Could not save the purchase. Try again.')}
        </Notice>
      )}
    </div>
  );
}
