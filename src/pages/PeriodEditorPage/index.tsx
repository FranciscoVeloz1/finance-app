import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AccountsPanel } from '../../components/AccountsPanel';
import { Button, ButtonLink } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { Panel } from '../../components/Panel';
import { PeriodForm } from '../../components/PeriodForm';
import { PredictionPanel } from '../../components/PredictionPanel';
import { PurchasesPanel } from '../../components/PurchasesPanel';
import { RemainingBox } from '../../components/RemainingBox';
import {
  useCreatePeriod,
  useDeletePeriod,
  usePeriod,
  useSavePrediction,
  useUpdatePeriod
} from '../../hooks/usePeriods';
import type { Period, PeriodFormValues, PeriodPayload, PredictionFormValues } from '../../types/finance';
import { buildNewPeriodValues, fromLocalInputValue, toLocalInputValue } from '../../utils/dateTime';
import { describeRequestError } from '../../utils/describeRequestError';
import styles from './PeriodEditorPage.module.css';

function toFormValues(period: Period): PeriodFormValues {
  return {
    periodName: period.periodName,
    reportPeriodBegin: toLocalInputValue(period.reportPeriodBegin),
    reportPeriodEnd: toLocalInputValue(period.reportPeriodEnd),
    periodBudget: period.periodBudget
  };
}

function toPayload(values: PeriodFormValues): PeriodPayload {
  return {
    periodName: values.periodName.trim(),
    reportPeriodBegin: fromLocalInputValue(values.reportPeriodBegin),
    reportPeriodEnd: fromLocalInputValue(values.reportPeriodEnd),
    periodBudget: values.periodBudget.trim()
  };
}

export function PeriodEditorPage() {
  const { periodId } = useParams();
  const navigate = useNavigate();
  const [newPeriodValues] = useState<PeriodFormValues>(() => {
    return { periodName: '', periodBudget: '', ...buildNewPeriodValues() };
  });
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [showPredictionSaved, setShowPredictionSaved] = useState(false);

  const isCreating = periodId === undefined;
  const periodQuery = usePeriod(periodId ?? '');
  const createMutation = useCreatePeriod();
  const updateMutation = useUpdatePeriod(periodId ?? '');
  const predictionMutation = useSavePrediction(periodId ?? '');
  const deleteMutation = useDeletePeriod();

  const period = periodQuery.data;
  const isClosed = period?.archived === true;
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const saveError = isCreating ? createMutation.error : updateMutation.error;

  function handleSave(values: PeriodFormValues) {
    setShowSaved(false);
    const payload = toPayload(values);

    if (isCreating) {
      createMutation.mutate(payload, {
        onSuccess: () => {
          navigate('/periods');
        }
      });

      return;
    }

    updateMutation.mutate(payload, {
      onSuccess: () => {
        setShowSaved(true);
      }
    });
  }

  function handleSavePrediction(values: PredictionFormValues) {
    setShowPredictionSaved(false);
    predictionMutation.mutate(values, {
      onSuccess: () => {
        setShowPredictionSaved(true);
      }
    });
  }

  function handleDelete() {
    deleteMutation.mutate(periodId ?? '', {
      onSuccess: () => {
        navigate('/periods');
      }
    });
  }

  if (!isCreating && periodQuery.isPending) {
    return (
      <div className={styles.page}>
        <p role="status" className={styles.status}>
          Loading period…
        </p>
      </div>
    );
  }

  if (!isCreating && periodQuery.isError) {
    return (
      <div className={styles.page}>
        <div className={styles.back}>
          <ButtonLink to="/periods" variant="text">
            Back to periods
          </ButtonLink>
        </div>
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(periodQuery.error, 'Could not load this period. Try again.')}
        </Notice>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.back}>
        <ButtonLink to="/periods" variant="text">
          Back to periods
        </ButtonLink>
      </div>

      <h1 className={styles.title}>{isCreating ? 'New period' : period?.periodName}</h1>

      {isClosed && (
        <Notice tone="notice" label="Closed" role="status">
          This period is closed. Its details can no longer change.
        </Notice>
      )}

      {period !== undefined && <RemainingBox period={period} showSetLink={false} />}

      <Panel id="period-details" title="Period details">
        {(isCreating || period !== undefined) && (
          <PeriodForm
            key={period?.updatedAt ?? 'new'}
            initialValues={period !== undefined ? toFormValues(period) : newPeriodValues}
            submitLabel={isCreating ? 'Create period' : 'Save changes'}
            isSaving={isSaving}
            disabled={isClosed}
            onSubmit={handleSave}
          />
        )}

        {saveError ? (
          <Notice tone="error" label="Error" role="alert">
            {describeRequestError(saveError, 'Could not save the period. Try again.')}
          </Notice>
        ) : null}

        {showSaved && !saveError && (
          <Notice tone="success" label="Saved" role="status">
            Changes saved.
          </Notice>
        )}
      </Panel>

      {period !== undefined && (
        <PredictionPanel
          period={period}
          disabled={isClosed}
          isSaving={predictionMutation.isPending}
          errorMessage={
            predictionMutation.isError
              ? describeRequestError(predictionMutation.error, 'Could not save the expected amount. Try again.')
              : null
          }
          saved={showPredictionSaved}
          onSubmit={handleSavePrediction}
        />
      )}

      {period !== undefined && <AccountsPanel period={period} disabled={isClosed} />}

      {period !== undefined && <PurchasesPanel period={period} disabled={isClosed} />}

      {period !== undefined && !isClosed && (
        <Panel id="delete-period" title="Delete period">
          {confirmingDelete ? (
            <>
              <Notice tone="alert" label="Confirm" role="alert">
                Delete “{period.periodName}” with its accounts and purchases? This cannot be undone.
              </Notice>
              <div className={styles.confirmActions}>
                <Button variant="danger" onClick={handleDelete} disabled={deleteMutation.isPending}>
                  {deleteMutation.isPending ? 'Deleting…' : 'Delete period'}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setConfirmingDelete(false);
                  }}
                >
                  Keep period
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className={styles.dangerText}>Deleting a period also deletes its accounts and purchases.</p>
              <Button
                variant="danger"
                block
                onClick={() => {
                  setConfirmingDelete(true);
                }}
              >
                Delete period
              </Button>
            </>
          )}

          {deleteMutation.isError && (
            <Notice tone="error" label="Error" role="alert">
              {describeRequestError(deleteMutation.error, 'Could not delete the period. Try again.')}
            </Notice>
          )}
        </Panel>
      )}
    </div>
  );
}
