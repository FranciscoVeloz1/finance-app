import { useEffect, useRef } from 'react';
import { Button } from '../Button';
import { Notice } from '../Notice';
import { describeRequestError } from '../../utils/describeRequestError';
import { formatAmount } from '../../utils/money';
import styles from './ClearAccountPurchasesDialog.module.css';

interface ClearAccountPurchasesDialogProps {
  accountName: string;
  count: number;
  total: string;
  isPending: boolean;
  error: unknown;
  onConfirm: () => void;
  onClose: () => void;
}

function confirmCopy(accountName: string, count: number, total: string): string {
  const amount = formatAmount(total);

  if (count === 1) {
    return `Delete the purchase on ${accountName} for ${amount}? What remains in this period goes back up by that amount. This cannot be undone.`;
  }

  return `Delete all ${count} purchases on ${accountName}? They add up to ${amount}. What remains in this period goes back up by that amount. This cannot be undone.`;
}

export function ClearAccountPurchasesDialog({
  accountName,
  count,
  total,
  isPending,
  error,
  onConfirm,
  onClose
}: ClearAccountPurchasesDialogProps) {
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
      aria-labelledby="clear-account-title"
      onCancel={(event) => {
        if (isPending) {
          event.preventDefault();
        }
      }}
      onClose={requestClose}
    >
      <div className={styles.header}>
        <h2 id="clear-account-title" className={styles.title}>
          Clear {accountName}
        </h2>
        <button type="button" className={styles.close} disabled={isPending} onClick={requestClose}>
          Close
        </button>
      </div>

      <div className={styles.body}>
        <p>{confirmCopy(accountName, count, total)}</p>
        <p className={styles.note}>The account stays. Only its purchases are removed.</p>

        {error !== null && (
          <Notice tone="error" label="Error" role="alert">
            {describeRequestError(error, 'Could not clear this account. Try again.')}
          </Notice>
        )}

        <div className={styles.actions}>
          <Button variant="danger" disabled={isPending} onClick={onConfirm}>
            {isPending ? 'Deleting…' : 'Delete all'}
          </Button>
          <Button variant="secondary" disabled={isPending} data-autofocus onClick={requestClose}>
            Keep purchases
          </Button>
        </div>
      </div>
    </dialog>
  );
}
