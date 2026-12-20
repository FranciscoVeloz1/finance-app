import { useState } from 'react';
import { AccountForm } from '../AccountForm';
import { AccountPlate } from '../AccountPlate';
import { Button } from '../Button';
import type { ForeignKeyOption } from '../ForeignKeySelect';
import { Notice } from '../Notice';
import { Panel } from '../Panel';
import { useAccounts, useCreateAccount, useDeleteAccount, useUpdateAccount } from '../../hooks/useAccounts';
import { useCategories } from '../../hooks/useCategories';
import { usePeriods } from '../../hooks/usePeriods';
import { useTemplates } from '../../hooks/useTemplates';
import type { Account, AccountFormValues, Period } from '../../types/finance';
import { formatPeriodRange } from '../../utils/dateTime';
import { describeRequestError } from '../../utils/describeRequestError';
import { formatAmount } from '../../utils/money';
import styles from './AccountsPanel.module.css';

const EMPTY_ASSIGNED_IDS: ReadonlySet<string> = new Set();

function assignedCategoryIds(account: Account): ReadonlySet<string> {
  return new Set(
    account.categories.map((assignment) => {
      return assignment.categoryId;
    })
  );
}

function toFormValues(account: Account): AccountFormValues {
  return {
    periodId: account.periodId,
    name: account.name,
    balance: account.balance,
    categories: account.categories.map((assignment) => {
      return {
        categoryId: assignment.categoryId,
        categoryLimit: assignment.categoryLimit,
        applyTemplates: false
      };
    })
  };
}

interface AccountsPanelProps {
  period: Period;
  disabled: boolean;
}

export function AccountsPanel({ period, disabled }: AccountsPanelProps) {
  const accountsQuery = useAccounts(period.id);
  const categoriesQuery = useCategories();
  const templatesQuery = useTemplates();
  const periodsQuery = usePeriods();
  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();
  const deleteMutation = useDeleteAccount();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  const periodOptions: ForeignKeyOption[] = (periodsQuery.data ?? [])
    .filter((candidate) => {
      return !candidate.archived;
    })
    .map((candidate) => {
      return {
        value: candidate.id,
        label: `${candidate.periodName} · ${formatPeriodRange(candidate.reportPeriodBegin, candidate.reportPeriodEnd)}`
      };
    });

  // Newest first from the API; ribbon colors follow creation order, oldest first.
  const accounts = accountsQuery.data ?? [];
  const catalog = categoriesQuery.data ?? [];
  const categoryIdsWithTemplates = new Set(
    (templatesQuery.data ?? []).map((template) => {
      return template.categoryId;
    })
  );
  const newAccountValues: AccountFormValues = {
    periodId: period.id,
    name: '',
    balance: '',
    categories: []
  };

  function handleCreate(values: AccountFormValues) {
    createMutation.mutate(values, {
      onSuccess: () => {
        setIsAdding(false);
      }
    });
  }

  function handleUpdate(accountId: string, values: AccountFormValues) {
    updateMutation.mutate(
      { accountId, values },
      {
        onSuccess: () => {
          setEditingId(null);
        }
      }
    );
  }

  function handleDelete(accountId: string) {
    deleteMutation.mutate(accountId, {
      onSuccess: () => {
        setConfirmingDeleteId(null);
      }
    });
  }

  const mutationError = createMutation.error ?? updateMutation.error ?? deleteMutation.error;

  return (
    <Panel id="accounts" title="Accounts">
      {period.allocation.exceedsBudget && (
        <Notice tone="notice" label="Allocation" role="status">
          Account balances add up to {formatAmount(period.allocation.accountBalanceSum)}, more than this period’s
          budget of {formatAmount(period.periodBudget)}. You can keep adding accounts.
        </Notice>
      )}

      {(accountsQuery.isPending || categoriesQuery.isPending || templatesQuery.isPending) && (
        <p role="status" className={styles.status}>
          Loading accounts…
        </p>
      )}

      {categoriesQuery.isError && (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(categoriesQuery.error, 'Could not load categories. Try again.')}
        </Notice>
      )}

      {accountsQuery.isError && (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(accountsQuery.error, 'Could not load accounts. Try again.')}
        </Notice>
      )}

      {accountsQuery.isSuccess && accounts.length === 0 && (
        <p className={styles.empty}>No accounts yet. Add one for each card or savings account.</p>
      )}

      {accounts.length > 0 && (
        <ul className={styles.list}>
          {accounts.map((account, index) => {
            return (
              <li key={account.id} className={styles.item}>
                {editingId === account.id && categoriesQuery.isSuccess && templatesQuery.isSuccess ? (
                  <AccountForm
                    id={`edit-account-${account.id}`}
                    initialValues={toFormValues(account)}
                    catalog={catalog}
                    categoryIdsWithTemplates={categoryIdsWithTemplates}
                    alreadyAssignedIds={assignedCategoryIds(account)}
                    periodOptions={periodOptions}
                    submitLabel="Save account"
                    isSaving={updateMutation.isPending}
                    onSubmit={(values) => {
                      handleUpdate(account.id, values);
                    }}
                    onCancel={() => {
                      setEditingId(null);
                    }}
                  />
                ) : (
                  <>
                    <AccountPlate
                      id={`account-plate-${account.id}`}
                      name={account.name}
                      ribbonIndex={accounts.length - 1 - index}
                      aside={<span className={styles.balance}>{formatAmount(account.balance)}</span>}
                    />
                    <div className={styles.detail}>
                      <p className={styles.limit}>Limit {formatAmount(account.accountLimit)}</p>
                      {account.categories.length > 0 && (
                        <p className={styles.assigned}>
                          {account.categories
                            .map((assignment) => {
                              return `${assignment.categoryName} ${formatAmount(assignment.categoryLimit)}`;
                            })
                            .join(' · ')}
                        </p>
                      )}
                      {!disabled && (
                        <div className={styles.actions}>
                          <Button
                            variant="text"
                            onClick={() => {
                              setConfirmingDeleteId(null);
                              setEditingId(account.id);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="text"
                            onClick={() => {
                              setEditingId(null);
                              setConfirmingDeleteId(account.id);
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {confirmingDeleteId === account.id && (
                  <div className={styles.confirm}>
                    <Notice tone="alert" label="Confirm" role="alert">
                      Delete “{account.name}” and every purchase recorded on it? This cannot be undone.
                    </Notice>
                    <div className={styles.confirmActions}>
                      <Button
                        variant="danger"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          handleDelete(account.id);
                        }}
                      >
                        {deleteMutation.isPending ? 'Deleting…' : 'Delete account'}
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setConfirmingDeleteId(null);
                        }}
                      >
                        Keep account
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!disabled &&
        (isAdding ? (
          categoriesQuery.isSuccess && templatesQuery.isSuccess ? (
            <AccountForm
              id="new-account"
              initialValues={newAccountValues}
              catalog={catalog}
              categoryIdsWithTemplates={categoryIdsWithTemplates}
              alreadyAssignedIds={EMPTY_ASSIGNED_IDS}
              periodOptions={periodOptions}
              submitLabel="Add account"
              isSaving={createMutation.isPending}
              onSubmit={handleCreate}
              onCancel={() => {
                setIsAdding(false);
              }}
            />
          ) : (
            <p role="status" className={styles.status}>
              Loading categories…
            </p>
          )
        ) : (
          <Button
            variant="secondary"
            block
            onClick={() => {
              setEditingId(null);
              setIsAdding(true);
            }}
          >
            Add account
          </Button>
        ))}

      {mutationError ? (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(mutationError, 'Could not save the account. Try again.')}
        </Notice>
      ) : null}
    </Panel>
  );
}
