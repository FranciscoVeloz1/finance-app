import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../Notice';
import { PurchaseForm } from '../PurchaseForm';
import { useAccounts } from '../../hooks/useAccounts';
import { useCreatePurchase } from '../../hooks/usePurchases';
import type { Account, Period } from '../../types/finance';
import { describeRequestError } from '../../utils/describeRequestError';
import { markJustLogged } from '../../utils/justLogged';
import { saveLastPurchaseChoice } from '../../utils/lastPurchaseChoice';
import { newPurchaseFormValues, toPurchasePayload } from '../../utils/purchaseForm';
import styles from './NewPurchaseForm.module.css';

interface NewPurchaseFormProps {
  period: Period;
  onDone: () => void;
}

function accountHasCategories(account: Account): boolean {
  return account.categories.length > 0;
}

export function NewPurchaseForm({ period, onDone }: NewPurchaseFormProps) {
  const accountsQuery = useAccounts(period.id);

  if (accountsQuery.isError) {
    return (
      <Notice tone="error" label="Error" role="alert">
        {describeRequestError(accountsQuery.error, 'Could not load the form. Try again.')}
      </Notice>
    );
  }

  if (!accountsQuery.isSuccess) {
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

  if (!accountsQuery.data.some(accountHasCategories)) {
    return (
      <p className={styles.hint}>
        Assign a category to an account first.{' '}
        <Link to={`/periods/${period.id}`} onClick={onDone}>
          Open the period
        </Link>
      </p>
    );
  }

  return <NewPurchaseFormBody accounts={accountsQuery.data} onDone={onDone} />;
}

interface NewPurchaseFormBodyProps {
  accounts: Account[];
  onDone: () => void;
}

function NewPurchaseFormBody({ accounts, onDone }: NewPurchaseFormBodyProps) {
  const createMutation = useCreatePurchase();
  const [draft] = useState(() => {
    return newPurchaseFormValues(accounts);
  });

  return (
    <div className={styles.body}>
      <PurchaseForm
        id="new-purchase-dialog"
        initialValues={draft}
        accounts={accounts}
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
