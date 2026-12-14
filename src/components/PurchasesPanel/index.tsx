import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../Button';
import type { ForeignKeyOption } from '../ForeignKeySelect';
import { Notice } from '../Notice';
import { Panel } from '../Panel';
import { PurchaseForm } from '../PurchaseForm';
import { useAccounts } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { useCreatePurchase, useDeletePurchase, usePurchases, useUpdatePurchase } from '../../hooks/usePurchases';
import type { Period, PurchaseFormValues } from '../../types/finance';
import { formatShortDateTime } from '../../utils/dateTime';
import { describeRequestError } from '../../utils/describeRequestError';
import { markJustLogged } from '../../utils/justLogged';
import { saveLastPurchaseChoice } from '../../utils/lastPurchaseChoice';
import { formatAmount } from '../../utils/money';
import { newPurchaseFormValues, toPurchaseFormValues, toPurchasePayload } from '../../utils/purchaseForm';
import styles from './PurchasesPanel.module.css';

interface PurchasesPanelProps {
  period: Period;
  disabled: boolean;
}

export function PurchasesPanel({ period, disabled }: PurchasesPanelProps) {
  const purchasesQuery = usePurchases(period.id);
  const accountsQuery = useAccounts(period.id);
  const categoriesQuery = useCategories();
  const createMutation = useCreatePurchase();
  const updateMutation = useUpdatePurchase();
  const deleteMutation = useDeletePurchase();

  const [addValues, setAddValues] = useState<PurchaseFormValues | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  const purchases = purchasesQuery.data ?? [];
  const accounts = accountsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const accountOptions: ForeignKeyOption[] = accounts.map((account) => {
    return { value: account.id, label: account.name };
  });
  const categoryOptions: ForeignKeyOption[] = categories.map((category) => {
    return { value: category.id, label: category.categoryName };
  });

  const canAdd = !disabled && accounts.length > 0 && categories.length > 0;
  const mutationError = createMutation.error ?? updateMutation.error ?? deleteMutation.error;

  function handleCreate(values: PurchaseFormValues) {
    createMutation.mutate(toPurchasePayload(values), {
      onSuccess: (purchase) => {
        saveLastPurchaseChoice({ accountId: values.accountId, categoryId: values.categoryId });
        markJustLogged(purchase.id);
        setAddValues(null);
      }
    });
  }

  function handleUpdate(purchaseId: string, values: PurchaseFormValues) {
    updateMutation.mutate(
      { purchaseId, payload: toPurchasePayload(values) },
      {
        onSuccess: () => {
          setEditingId(null);
        }
      }
    );
  }

  function handleDelete(purchaseId: string) {
    deleteMutation.mutate(purchaseId, {
      onSuccess: () => {
        setConfirmingDeleteId(null);
      }
    });
  }

  return (
    <Panel id="purchases" title="Purchases">
      {accountsQuery.isSuccess && accounts.length === 0 && (
        <p className={styles.hint}>Add an account above first. Every purchase belongs to one account.</p>
      )}

      {categoriesQuery.isSuccess && categories.length === 0 && (
        <p className={styles.hint}>
          Create a category first. Every purchase needs one. <Link to="/categories">Go to categories</Link>
        </p>
      )}

      {purchasesQuery.isPending && (
        <p role="status" className={styles.status}>
          Loading purchases…
        </p>
      )}

      {purchasesQuery.isError && (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(purchasesQuery.error, 'Could not load purchases. Try again.')}
        </Notice>
      )}

      {purchasesQuery.isSuccess && purchases.length === 0 && (
        <p className={styles.empty}>No purchases in this period yet.</p>
      )}

      {purchases.length > 0 && (
        <ul className={styles.list}>
          {purchases.map((purchase) => {
            return (
              <li key={purchase.id} className={styles.item}>
                {editingId === purchase.id ? (
                  <PurchaseForm
                    id={`purchase-${purchase.id}`}
                    initialValues={toPurchaseFormValues(purchase)}
                    accountOptions={accountOptions}
                    categoryOptions={categoryOptions}
                    submitLabel="Save purchase"
                    isSaving={updateMutation.isPending}
                    focusAmount={false}
                    expandDetails
                    onSubmit={(values) => {
                      handleUpdate(purchase.id, values);
                    }}
                    onCancel={() => {
                      setEditingId(null);
                    }}
                  />
                ) : (
                  <div className={styles.row}>
                    <div className={styles.rowText}>
                      <span className={styles.name}>{purchase.purchaseName}</span>
                      <span className={styles.meta}>
                        {purchase.categoryName} · {purchase.accountName} · {formatShortDateTime(purchase.purchasedAt)}
                      </span>
                      {purchase.comments !== '' && <span className={styles.comment}>{purchase.comments}</span>}
                    </div>
                    <span className={styles.amount}>{formatAmount(purchase.price)}</span>
                    {!disabled && (
                      <div className={styles.actions}>
                        <Button
                          variant="text"
                          onClick={() => {
                            setConfirmingDeleteId(null);
                            setAddValues(null);
                            setEditingId(purchase.id);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="text"
                          onClick={() => {
                            setEditingId(null);
                            setConfirmingDeleteId(purchase.id);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {confirmingDeleteId === purchase.id && (
                  <div className={styles.confirm}>
                    <Notice tone="alert" label="Confirm" role="alert">
                      Delete “{purchase.purchaseName}” for {formatAmount(purchase.price)}? What remains in this period
                      goes back up by that amount.
                    </Notice>
                    <div className={styles.confirmActions}>
                      <Button
                        variant="danger"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          handleDelete(purchase.id);
                        }}
                      >
                        {deleteMutation.isPending ? 'Deleting…' : 'Delete purchase'}
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setConfirmingDeleteId(null);
                        }}
                      >
                        Keep purchase
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {canAdd &&
        (addValues !== null ? (
          <PurchaseForm
            id="new-purchase"
            initialValues={addValues}
            accountOptions={accountOptions}
            categoryOptions={categoryOptions}
            submitLabel="Add purchase"
            isSaving={createMutation.isPending}
            focusAmount
            expandDetails={false}
            onSubmit={handleCreate}
            onCancel={() => {
              setAddValues(null);
            }}
          />
        ) : (
          <Button
            variant="secondary"
            block
            onClick={() => {
              setEditingId(null);
              setAddValues(newPurchaseFormValues(accountOptions, categoryOptions));
            }}
          >
            Add purchase
          </Button>
        ))}

      {mutationError ? (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(mutationError, 'Could not save the purchase. Try again.')}
        </Notice>
      ) : null}
    </Panel>
  );
}
