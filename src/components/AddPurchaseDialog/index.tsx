import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../Notice';
import { NewPurchaseForm } from '../NewPurchaseForm';
import { useCurrentPeriodPurchases } from '../../hooks/useCurrentPeriod';
import { describeRequestError } from '../../utils/describeRequestError';
import styles from './AddPurchaseDialog.module.css';

interface AddPurchaseDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

// Native <dialog> gives focus trapping, Escape to close, and the backdrop for free.
export function AddPurchaseDialog({ isOpen, onClose }: AddPurchaseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog === null) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }

    if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="add-purchase-title" onClose={onClose}>
      <div className={styles.header}>
        <h2 id="add-purchase-title" className={styles.title}>
          Add purchase
        </h2>
        <button type="button" className={styles.close} onClick={onClose}>
          Close
        </button>
      </div>

      <div className={styles.body}>{isOpen && <AddPurchaseContent onDone={onClose} />}</div>
    </dialog>
  );
}

interface AddPurchaseContentProps {
  onDone: () => void;
}

function AddPurchaseContent({ onDone }: AddPurchaseContentProps) {
  const currentQuery = useCurrentPeriodPurchases();

  if (currentQuery.isError) {
    return (
      <Notice tone="error" label="Error" role="alert">
        {describeRequestError(currentQuery.error, 'Could not load the current period. Try again.')}
      </Notice>
    );
  }

  const data = currentQuery.data;

  if (data === undefined) {
    return (
      <p role="status" className={styles.status}>
        Loading…
      </p>
    );
  }

  if (data.period === null) {
    return (
      <div className={styles.notice}>
        <p className={styles.status}>No active period right now. Purchases are logged to the current period.</p>
        <Link to="/periods/new" onClick={onDone} className={styles.link}>
          Start a period
        </Link>
      </div>
    );
  }

  return <NewPurchaseForm period={data.period} onDone={onDone} />;
}
