import { useState } from 'react';
import { useClearAccountPurchases } from '../../hooks/usePurchases';
import type { PurchaseGroup } from '../../types/finance';
import { formatShortDateTime } from '../../utils/dateTime';
import { formatAmount, sumAmounts } from '../../utils/money';
import { AccountPlate } from '../AccountPlate';
import { Button } from '../Button';
import { ClearAccountPurchasesDialog } from '../ClearAccountPurchasesDialog';
import { Tag } from '../Tag';
import styles from './PurchaseGroupList.module.css';

interface PurchaseGroupListProps {
  groups: PurchaseGroup[];
  newPurchaseId: string | null;
  canClear: boolean;
}

function countLabel(count: number): string {
  return count === 1 ? '1 purchase' : `${count} purchases`;
}

// One identical table module per account, stacked top to bottom like the monthly sheet.
// From 30rem the category is its own column, like the sheet; below that it joins the meta line.
export function PurchaseGroupList({ groups, newPurchaseId, canClear }: PurchaseGroupListProps) {
  const clearMutation = useClearAccountPurchases();
  const [clearingId, setClearingId] = useState<string | null>(null);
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
                </tr>
              </thead>
              <tbody>
                {group.purchases.length === 0 ? (
                  <tr>
                    <td colSpan={3} className={styles.none}>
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
    </div>
  );
}
