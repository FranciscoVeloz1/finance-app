import { useState } from 'react';
import { useClearAccountPurchases } from '../../hooks/usePurchases';
import type { Purchase, PurchaseGroup } from '../../types/finance';
import { formatShortDateTime } from '../../utils/dateTime';
import { absoluteAmount, formatAmount, isNegativeAmount, subtractAmounts, sumAmounts } from '../../utils/money';
import { AccountPlate } from '../AccountPlate';
import { Button } from '../Button';
import { ClearAccountPurchasesDialog } from '../ClearAccountPurchasesDialog';
import { EditPurchaseDialog } from '../EditPurchaseDialog';
import { Tag } from '../Tag';
import styles from './PurchaseGroupList.module.css';

interface PurchaseGroupListProps {
  periodId: string;
  groups: PurchaseGroup[];
  newPurchaseId: string | null;
  canClear: boolean;
  canEdit: boolean;
}

function countLabel(count: number): string {
  return count === 1 ? '1 purchase' : `${count} purchases`;
}

function AccountFigures({ limit, spent }: { limit: string; spent: string }) {
  const left = subtractAmounts(limit, spent);
  const overLimit = isNegativeAmount(left);

  return (
    <div className={styles.figures}>
      <div className={`${styles.cell} ${styles.limit}`}>
        <span className={styles.figureLabel}>Limit</span>
        <span className={styles.figureValue}>{formatAmount(limit)}</span>
      </div>
      <div className={styles.cell}>
        <span className={styles.figureLabel}>Spent</span>
        <span className={styles.figureValue}>{formatAmount(spent)}</span>
      </div>
      <div className={`${styles.cell} ${overLimit ? styles.over : styles.left}`}>
        <span className={styles.figureLabel}>{overLimit ? 'Over' : 'Left'}</span>
        <span className={styles.figureValue}>{formatAmount(overLimit ? absoluteAmount(left) : left)}</span>
      </div>
    </div>
  );
}

// One identical table module per account, stacked top to bottom like the monthly sheet.
// From 30rem the category is its own column, like the sheet; below that it joins the meta line.
export function PurchaseGroupList({ periodId, groups, newPurchaseId, canClear, canEdit }: PurchaseGroupListProps) {
  const clearMutation = useClearAccountPurchases();
  const [clearingId, setClearingId] = useState<string | null>(null);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const clearing = groups.find((group) => {
    return group.accountId === clearingId;
  });

  if (groups.length === 0) {
    return <p className={styles.empty}>No accounts in this period yet. Add one from Manage this period.</p>;
  }

  return (
    <div className={styles.groups}>
      {groups.map((group, index) => {
        const headingId = `account-${group.accountId}`;
        const showClear = canClear && group.purchases.length > 0;
        const spent = sumAmounts(
          group.purchases.map((purchase) => {
            return purchase.price;
          })
        );

        return (
          <section key={group.accountId} className={styles.module} aria-labelledby={headingId}>
            <AccountPlate
              id={headingId}
              name={group.accountName}
              ribbonIndex={index}
              aside={
                <span className={styles.aside}>
                  <span className={styles.count}>{countLabel(group.purchases.length)}</span>
                  {showClear && (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        clearMutation.reset();
                        setClearingId(group.accountId);
                      }}
                    >
                      Clear
                    </Button>
                  )}
                </span>
              }
            />
            <AccountFigures limit={group.accountLimit} spent={spent} />
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col" className={styles.itemHead}>
                    Item
                  </th>
                  <th scope="col" className={styles.categoryHead}>
                    Category
                  </th>
                  <th scope="col" className={styles.costHead}>
                    Cost
                  </th>
                  {canEdit && (
                    <th scope="col" className={styles.editHead}>
                      <span className={styles.editHeadLabel}>Edit</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {group.purchases.length === 0 ? (
                  <tr>
                    <td colSpan={canEdit ? 4 : 3} className={styles.none}>
                      No purchases on this account yet.
                    </td>
                  </tr>
                ) : (
                  group.purchases.map((purchase) => {
                    const isNew = purchase.id === newPurchaseId;

                    return (
                      <tr key={purchase.id} className={isNew ? styles.newRow : undefined}>
                        <td className={styles.itemCell}>
                          <span className={styles.name}>
                            {purchase.purchaseName}
                            {isNew && <Tag tone="new">New</Tag>}
                          </span>
                          <span className={styles.meta}>
                            <span className={styles.metaCategory}>{purchase.categoryName} · </span>
                            {formatShortDateTime(purchase.purchasedAt)}
                          </span>
                          {purchase.comments !== '' && <span className={styles.comment}>{purchase.comments}</span>}
                        </td>
                        <td className={styles.categoryCell}>{purchase.categoryName}</td>
                        <td className={styles.costCell}>{formatAmount(purchase.price)}</td>
                        {canEdit && (
                          <td className={styles.editCell}>
                            <Button
                              variant="text"
                              onClick={() => {
                                setClearingId(null);
                                setEditingPurchase(purchase);
                              }}
                            >
                              Edit
                            </Button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>
        );
      })}

      {clearing !== undefined && (
        <ClearAccountPurchasesDialog
          accountName={clearing.accountName}
          count={clearing.purchases.length}
          total={sumAmounts(
            clearing.purchases.map((purchase) => {
              return purchase.price;
            })
          )}
          isPending={clearMutation.isPending}
          error={clearMutation.error}
          onConfirm={() => {
            clearMutation.mutate(clearing.accountId, {
              onSuccess: () => {
                setClearingId(null);
              }
            });
          }}
          onClose={() => {
            setClearingId(null);
          }}
        />
      )}

      {editingPurchase !== null && (
        <EditPurchaseDialog
          periodId={periodId}
          purchase={editingPurchase}
          onClose={() => {
            setEditingPurchase(null);
          }}
        />
      )}
    </div>
  );
}
