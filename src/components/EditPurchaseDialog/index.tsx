import { useEffect, useRef } from 'react';
import { Notice } from '../Notice';
import { PurchaseForm } from '../PurchaseForm';
import { useAccounts } from '../../hooks/useAccounts';
import { useUpdatePurchase } from '../../hooks/usePurchases';
import type { Purchase, PurchaseFormValues } from '../../types/finance';
import { describeRequestError } from '../../utils/describeRequestError';
import { toPurchaseFormValues, toPurchasePayload } from '../../utils/purchaseForm';
import styles from './EditPurchaseDialog.module.css';

interface EditPurchaseDialogProps {
  periodId: string;
  purchase: Purchase;
  onClose: () => void;
}

// Native <dialog> gives focus trapping, Escape to close, and the backdrop for free.
export function EditPurchaseDialog({ periodId, purchase, onClose }: EditPurchaseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const accountsQuery = useAccounts(periodId);
  const updateMutation = useUpdatePurchase();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog === null) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }
  }, []);

  function handleSubmit(values: PurchaseFormValues) {
    updateMutation.mutate(
      { purchaseId: purchase.id, payload: toPurchasePayload(values) },
      {
        onSuccess: () => {
          onClose();
        }
      }
    );
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="edit-purchase-title"
      onClose={onClose}
    >
      <div className={styles.header}>
        <h2 id="edit-purchase-title" className={styles.title}>
          Edit purchase
        </h2>
        <button type="button" className={styles.close} onClick={onClose}>
          Close
        </button>
      </div>

      <div className={styles.body}>
        {accountsQuery.isError && (
          <Notice tone="error" label="Error" role="alert">
            {describeRequestError(accountsQuery.error, 'Could not load accounts. Try again.')}
          </Notice>
        )}

        {accountsQuery.isPending && (
          <p role="status" className={styles.status}>
            Loading…
          </p>
        )}

        {accountsQuery.isSuccess && (
          <PurchaseForm
            id={`edit-purchase-${purchase.id}`}
            initialValues={toPurchaseFormValues(purchase)}
            accounts={accountsQuery.data}
            submitLabel="Save purchase"
            isSaving={updateMutation.isPending}
            focusAmount={false}
            expandDetails
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        )}

        {updateMutation.isError && (
          <Notice tone="error" label="Error" role="alert">
            {describeRequestError(updateMutation.error, 'Could not save the purchase. Try again.')}
          </Notice>
        )}
      </div>
    </dialog>
  );
}
