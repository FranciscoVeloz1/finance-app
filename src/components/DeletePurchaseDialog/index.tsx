import { useEffect, useRef } from 'react';
import { Button } from '../Button';
import { Notice } from '../Notice';
import { describeRequestError } from '../../utils/describeRequestError';
import { formatAmount } from '../../utils/money';
import styles from './DeletePurchaseDialog.module.css';

interface DeletePurchaseDialogProps {
  purchaseName: string;
  price: string;
  isPending: boolean;
  error: unknown;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeletePurchaseDialog({
  purchaseName,
  price,
  isPending,
  error,
  onConfirm,
  onClose
}: DeletePurchaseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog === null) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }

    function handleBackdropClick(event: MouseEvent) {
      if (event.target !== dialog || isPending) {
        return;
      }

      onClose();
    }

    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [isPending, onClose]);

  function requestClose() {
    if (isPending) {
      return;
    }

    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="delete-purchase-title"
      onCancel={(event) => {
        if (isPending) {
          event.preventDefault();
        }
      }}
      onClose={requestClose}
    >
      <div className={styles.header}>
        <h2 id="delete-purchase-title" className={styles.title}>
          Delete purchase
        </h2>
        <button type="button" className={styles.close} disabled={isPending} onClick={requestClose}>
          Close
        </button>
      </div>

      <div className={styles.body}>
        <p>
          Delete “{purchaseName}” for {formatAmount(price)}? What remains in this period goes back up by that amount.
          This cannot be undone.
        </p>

        {error !== null && (
          <Notice tone="error" label="Error" role="alert">
            {describeRequestError(error, 'Could not delete this purchase. Try again.')}
          </Notice>
        )}

        <div className={styles.actions}>
          <Button variant="danger" disabled={isPending} onClick={onConfirm}>
            {isPending ? 'Deleting…' : 'Delete purchase'}
          </Button>
          <Button variant="secondary" disabled={isPending} data-autofocus onClick={requestClose}>
            Keep purchase
          </Button>
        </div>
      </div>
    </dialog>
  );
}
